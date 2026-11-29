import {
  beltTiers,
  buildings,
  defaultRecipeFor,
  extractors,
  isFluid,
  items,
  mapTotals,
  miners,
  pipeTiers,
  POWER_EXPONENT,
  powerOptions,
  purities,
  recipes,
  recipesForItem,
} from "../data/gameData";
import { ceilCount } from "../utils/format";
import { solveCoveringLP, solvePackingLP } from "./simplex";

const EPS = 1e-7;

// Solver costs: raw resources dominate, weighted by how scarce they are on
// the map (iron ore = 1, caterium ≈ 6); water is plentiful so it is cheap;
// machines cost a little so the solver never runs recipes it doesn't need.
const WATER_COST = 0.05;
const MACHINE_COST = 1e-3;
const rawCost = (itemId) =>
  itemId === "water" ? WATER_COST : mapTotals.ironOre / (mapTotals[itemId] ?? mapTotals.ironOre);

// Splits `exact` machines' worth of work into whole buildings that run at
// most `maxClock` (1 = 100%), all sharing the same clock speed.
// `powerMultiplier` covers Somersloop amplification.
function allocateMachines(exact, maxClock, basePowerMw, powerMultiplier = 1) {
  const built = exact > EPS ? Math.max(1, ceilCount(exact / maxClock)) : 0;
  const clock = built ? exact / built : 0;
  // Each power shard adds 50% clock speed above 100%.
  const shardsPerMachine = clock > 1 ? ceilCount((clock - 1) / 0.5) : 0;
  return {
    machineCount: exact,
    built,
    clock,
    shards: built * shardsPerMachine,
    powerMw: basePowerMw * powerMultiplier * built * Math.pow(clock, POWER_EXPONENT),
  };
}

function extractorFor(itemId, minerId, purityId) {
  const purity = purities[purityId] ?? purities.normal;
  // Gathered by hand or left over from power plants: no machine to build.
  if (items[itemId]?.collected) {
    return { id: "collected", name: items[itemId].collected, rate: Infinity, powerMw: 0 };
  }
  const fluidExtractor = extractors[items[itemId]?.extractor];
  if (fluidExtractor) {
    const multiplier = fluidExtractor.usesPurity ? purity.multiplier : 1;
    return { ...fluidExtractor, rate: fluidExtractor.rate * multiplier };
  }
  const miner = miners[minerId] ?? miners.mk1;
  return { ...miner, rate: miner.rate * purity.multiplier };
}

// Belts/pipes needed to carry `rate` with the best tier available.
export function transportFor(itemId, rate, beltTier = 6, pipeTier = 2) {
  const fluid = isFluid(itemId);
  const tiers = fluid ? pipeTiers : beltTiers;
  const best = tiers.find((tier) => tier.tier === Number(fluid ? pipeTier : beltTier)) ?? tiers.at(-1);
  const minimum = tiers.find((tier) => tier.rate + EPS >= rate);
  return {
    kind: fluid ? "pipe" : "belt",
    lanes: Math.max(1, Math.ceil(rate / best.rate - EPS)),
    limit: best.rate,
    // Lowest single tier that could carry it (null if none can).
    minimumTier: minimum ? minimum.name : null,
  };
}

/**
 * Builds a production plan.
 *
 * - targets: [{ itemId, rate }] — units/min of each requested product.
 * - recipeChoices: { [itemId]: recipeId } — recipe overrides per item.
 * - minerId / purityId — how raw resources are extracted.
 * - maxClock — highest clock speed allowed (1 = 100%, 2.5 = 250%).
 * - sloops: { [recipeId]: true } — recipes whose machines are fully
 *   Somersloop-amplified (2× output, 4× power).
 * - beltTier / pipeTier — best belt (1–6) and pipe (1–2) available.
 * - mode: "rates" makes exactly the target rates. "max" treats target rates
 *   as a ratio and makes as much as possible from `resourceLimits`
 *   ({ [rawItemId]: perMinute }); water is unlimited when `freeWater`.
 * - autoRecipes: let the solver pick from all standard recipes plus the
 *   alternates in `unlocked` ({ [recipeId]: true }) instead of using
 *   `recipeChoices`. It minimizes scarcity-weighted resources (rates mode)
 *   or maximizes output (max mode).
 * - powerSource: a powerOptions id. When set, power (MW) is balanced like an
 *   item: every machine uses it, and the solver adds enough generators plus
 *   the chain that makes their fuel (whose machines need power too).
 *
 * The chosen recipes are balanced with a linear program, so byproducts
 * (e.g. Heavy Oil Residue from Plastic) are used before more is made, and
 * recycling loops work.
 */
export function calculateProductionPlan({
  targets,
  recipeChoices = {},
  minerId = "mk1",
  purityId = "normal",
  maxClock = 1,
  sloops = {},
  beltTier = 6,
  pipeTier = 2,
  mode = "rates",
  resourceLimits = {},
  freeWater = true,
  autoRecipes = false,
  unlocked = {},
  powerSource = "none",
}) {
  const getRecipe = (itemId) => {
    const chosen = recipes[recipeChoices[itemId]];
    if (chosen?.outputs.some((output) => output.itemId === itemId)) return chosen;
    return defaultRecipeFor(itemId);
  };
  // Recipes the solver may use for an item: just the chosen one, or (with
  // autoRecipes) every standard recipe plus the unlocked alternates.
  const allowedRecipes = (itemId) => {
    if (!autoRecipes) {
      const recipe = getRecipe(itemId);
      return recipe ? [recipe] : [];
    }
    return recipesForItem(itemId).filter((recipe) => !recipe.alt || unlocked[recipe.id]);
  };
  const isRaw = (itemId) => Boolean(items[itemId]?.raw) || allowedRecipes(itemId).length === 0;

  // Merge duplicate targets and drop invalid ones.
  const targetRates = new Map();
  targets.forEach(({ itemId, rate }) => {
    const value = Number(rate);
    if (!isRaw(itemId) && Number.isFinite(value) && value > 0) {
      targetRates.set(itemId, (targetRates.get(itemId) || 0) + value);
    }
  });
  const targetIds = [...targetRates.keys()];

  // Collect the recipes the chain can use: the allowed recipes for every
  // item that has to be made, following inputs down to raw resources.
  const chainItems = []; // items that need a recipe, in discovery order
  const usedRecipes = new Map();
  const seen = new Set();
  const stack = [...targetIds].reverse();

  // Generators are a pseudo-recipe that turns fuel into "power".
  const powerOption = powerOptions.find((option) => option.id === powerSource && option.building);
  const planPower = Boolean(powerOption) && targetIds.length > 0;
  if (planPower) {
    const plant = buildings[powerOption.building];
    const generator = {
      id: `power:${powerOption.id}`,
      name: powerOption.inputs.length ? `Burn ${items[powerOption.inputs[0][0]].name}` : "Geothermal power",
      buildingId: plant.id,
      alt: false,
      generator: true,
      inputs: powerOption.inputs.map(([itemId, rate]) => ({ itemId, rate })),
      outputs: [
        { itemId: "power", rate: plant.generates },
        ...(powerOption.waste ?? []).map(([itemId, rate]) => ({ itemId, rate })),
      ],
    };
    usedRecipes.set(generator.id, generator);
    generator.inputs.forEach((input) => stack.push(input.itemId));
  }

  while (stack.length) {
    const itemId = stack.pop();
    if (seen.has(itemId)) continue;
    seen.add(itemId);
    if (isRaw(itemId)) continue;
    chainItems.push(itemId);
    allowedRecipes(itemId).forEach((recipe) => {
      usedRecipes.set(recipe.id, recipe);
      [...recipe.inputs].reverse().forEach((input) => stack.push(input.itemId));
    });
  }

  const chainInfo = () =>
    chainItems.map((itemId) => ({ itemId, recipeId: autoRecipes ? null : getRecipe(itemId).id }));
  // Only buildings with Somersloop slots can be amplified (not Packagers).
  const amplified = (recipeId) =>
    Boolean(sloops[recipeId]) && (buildings[recipes[recipeId]?.buildingId]?.sloopSlots ?? 0) > 0;
  const outputMultiplier = (recipeId) => (amplified(recipeId) ? 2 : 1);
  const basePower = (recipe) => recipe.powerMw ?? buildings[recipe.buildingId].powerMw;
  // The solver works at 100% clock; overclocked machines use a bit more power
  // per item, so allow for the worst case when planning generators.
  const clockFactor = Math.pow(Math.max(1, maxClock), POWER_EXPONENT - 1);

  // LP variables: machines per recipe, then extraction per raw resource.
  const recipeList = [...usedRecipes.values()];
  const itemSet = new Set(targetIds);
  recipeList.forEach((recipe) =>
    [...recipe.inputs, ...recipe.outputs].forEach((entry) => itemSet.add(entry.itemId))
  );
  const itemList = [...itemSet];
  const rawList = itemList.filter((itemId) => items[itemId]?.raw);
  const variableCount = recipeList.length + rawList.length;

  const rowOf = new Map(itemList.map((itemId, index) => [itemId, index]));
  const A = itemList.map(() => new Array(variableCount).fill(0));
  recipeList.forEach((recipe, column) => {
    recipe.inputs.forEach((input) => (A[rowOf.get(input.itemId)][column] -= input.rate));
    recipe.outputs.forEach(
      (output) =>
        (A[rowOf.get(output.itemId)][column] += output.rate * outputMultiplier(recipe.id))
    );
  });
  rawList.forEach((itemId, index) => (A[rowOf.get(itemId)][recipeList.length + index] = 1));

  // Power use per machine (and per unit extracted), when generators are planned.
  if (planPower) {
    const powerRow = A[rowOf.get("power")];
    recipeList.forEach((recipe, column) => {
      if (recipe.generator) return;
      const multiplier = outputMultiplier(recipe.id);
      powerRow[column] -= basePower(recipe) * multiplier * multiplier * clockFactor;
    });
    rawList.forEach((itemId, index) => {
      const extractor = extractorFor(itemId, minerId, purityId);
      if (Number.isFinite(extractor.rate)) {
        powerRow[recipeList.length + index] -= (extractor.powerMw / extractor.rate) * clockFactor;
      }
    });
  }

  const cost = [
    ...recipeList.map(() => MACHINE_COST),
    ...rawList.map(rawCost),
  ];
  const demand = itemList.map((itemId) => targetRates.get(itemId) || 0);

  const loopError =
    "These recipes can't make the requested products: they only feed each other in a loop. Pick a different recipe for one of the items in the loop.";
  const limitOf = (itemId) =>
    itemId === "water" && freeWater ? Infinity : Math.max(0, Number(resourceLimits[itemId]) || 0);

  let machinesFor;
  let extractedFor;
  let scale = null;

  if (mode === "max" && targetIds.length) {
    // Maximize `scale`, where each product is made at ratio × scale, without
    // extracting more of any resource than is available.
    // Columns: machines per recipe, extraction per available resource, scale.
    const available = rawList.filter((itemId) => limitOf(itemId) > 0);
    const missing = rawList.filter((itemId) => limitOf(itemId) <= 0);
    const width = recipeList.length + available.length + 1;
    const rows = [];
    const limits = [];
    itemList.forEach((itemId, row) => {
      // ratio × scale − (net production of the item) ≤ 0
      const line = new Array(width).fill(0);
      recipeList.forEach((_, column) => (line[column] = -A[row][column]));
      available.forEach((rawId, k) => {
        if (rawId === itemId) line[recipeList.length + k] = -1;
      });
      line[width - 1] = targetRates.get(itemId) || 0;
      rows.push(line);
      limits.push(0);
    });
    available.forEach((rawId, k) => {
      if (limitOf(rawId) === Infinity) return;
      const line = new Array(width).fill(0);
      line[recipeList.length + k] = 1;
      rows.push(line);
      limits.push(limitOf(rawId));
    });
    // Tiny penalties keep machines and extraction to what's needed.
    const gain = [
      ...recipeList.map(() => -1e-6),
      ...available.map((itemId) => -1e-7 * rawCost(itemId)),
      1,
    ];
    const result = solvePackingLP(rows, gain, limits);
    if (result.unbounded) {
      return { error: "Add a limit for at least one resource this chain uses.", chainItems: chainInfo() };
    }
    scale = result.x[width - 1];
    if (scale <= 1e-9) {
      const names = missing.map((itemId) => items[itemId].name).join(", ");
      return {
        error: missing.length
          ? `Nothing can be made: this chain also needs ${names}. Add ${missing.length === 1 ? "it" : "them"} under Available resources.`
          : "Nothing can be made with these resources and recipes.",
        chainItems: chainInfo(),
      };
    }
    targetIds.forEach((itemId) => targetRates.set(itemId, targetRates.get(itemId) * scale));
    machinesFor = new Map(recipeList.map((recipe, index) => [recipe.id, result.x[index]]));
    extractedFor = new Map(available.map((itemId, k) => [itemId, result.x[recipeList.length + k]]));
  } else {
    const solution = targetIds.length ? solveCoveringLP(A, cost, demand) : { x: [] };
    if (solution.infeasible) return { error: loopError, chainItems: chainInfo() };
    machinesFor = new Map(recipeList.map((recipe, index) => [recipe.id, solution.x[index] ?? 0]));
    extractedFor = new Map(rawList.map((itemId, index) => [itemId, solution.x[recipeList.length + index] ?? 0]));
  }

  // Production nodes, one per recipe that runs.
  const nodes = recipeList
    .filter((recipe) => machinesFor.get(recipe.id) > EPS)
    .map((recipe) => {
      const exact = machinesFor.get(recipe.id);
      const building = buildings[recipe.buildingId];
      const multiplier = outputMultiplier(recipe.id);
      const allOutputs = recipe.outputs.map((output) => ({
        itemId: output.itemId,
        rate: output.rate * multiplier * exact,
      }));
      // Power isn't an item to show; generators report it as generatedMw.
      const outputs = allOutputs.filter((output) => output.itemId !== "power");
      const machines = recipe.generator
        ? { ...allocateMachines(exact, maxClock, 0), powerMw: 0, shards: 0 }
        : allocateMachines(exact, maxClock, basePower(recipe), multiplier * multiplier);
      return {
        id: recipe.id,
        generator: Boolean(recipe.generator),
        generatedMw: recipe.generator ? building.generates * exact : 0,
        // A generator's card shows its fuel (or the building, for geothermal).
        itemId: outputs[0]?.itemId ?? recipe.inputs[0]?.itemId ?? recipe.buildingId,
        recipeId: recipe.id,
        recipeName: recipe.name,
        alt: recipe.alt,
        buildingId: building.id,
        buildingName: building.name,
        rate: outputs[0]?.rate ?? 0,
        outputs,
        inputs: recipe.inputs.map((input) => ({ itemId: input.itemId, rate: input.rate * exact })),
        amplified: amplified(recipe.id),
        sloopSlots: building.sloopSlots,
        sloops: amplified(recipe.id) ? building.sloopSlots * machines.built : 0,
        ...machines,
      };
    });

  const rawInputs = rawList
    .filter((itemId) => extractedFor.get(itemId) > EPS)
    .map((itemId) => {
      const rate = extractedFor.get(itemId);
      const extractor = extractorFor(itemId, minerId, purityId);
      return {
        id: itemId,
        itemId,
        rate,
        extractorId: extractor.id,
        extractorName: extractor.name,
        // Available amount in max mode (null = unlimited / not limited).
        limit: mode === "max" && limitOf(itemId) !== Infinity ? limitOf(itemId) : null,
        ...allocateMachines(rate / extractor.rate, maxClock, extractor.powerMw),
      };
    });

  // Item balance: who makes each item and who uses it.
  const balance = new Map();
  const entryFor = (itemId) => {
    if (!balance.has(itemId)) balance.set(itemId, { itemId, producers: [], consumers: [] });
    return balance.get(itemId);
  };
  rawInputs.forEach((raw) => entryFor(raw.itemId).producers.push({ id: raw.id, rate: raw.rate }));
  nodes.forEach((node) => {
    node.outputs.forEach((output) => entryFor(output.itemId).producers.push({ id: node.id, rate: output.rate }));
    node.inputs.forEach((input) => entryFor(input.itemId).consumers.push({ id: node.id, rate: input.rate }));
  });
  targetIds.forEach((itemId) =>
    entryFor(itemId).consumers.push({ id: `output:${itemId}`, rate: targetRates.get(itemId) })
  );

  // Split every item's production across its consumers proportionally;
  // anything left over goes to an "excess" sink.
  const flows = [];
  const excess = [];
  balance.forEach((entry) => {
    if (entry.itemId === "power") return; // power is summarised separately
    const produced = entry.producers.reduce((total, p) => total + p.rate, 0);
    const used = entry.consumers.reduce((total, c) => total + c.rate, 0);
    const extra = produced - used;
    if (extra > 1e-4) {
      excess.push({ itemId: entry.itemId, rate: extra });
      entry.consumers.push({ id: `excess:${entry.itemId}`, rate: extra });
    }
    entry.produced = produced;
    entry.used = used;
    if (produced <= EPS) return;
    entry.producers.forEach((producer) =>
      entry.consumers.forEach((consumer) => {
        const rate = (producer.rate * consumer.rate) / produced;
        if (rate > 1e-6) {
          flows.push({
            from: producer.id,
            to: consumer.id,
            itemId: entry.itemId,
            rate,
            ...transportFor(entry.itemId, rate, beltTier, pipeTier),
          });
        }
      })
    );
  });

  // Graph depth: longest path to a final output (back edges of loops ignored).
  // Byproduct flows (e.g. water a Battery gives off, fed back to Sulfuric
  // Acid) are left out so they don't pull suppliers to the wrong side,
  // unless a step has nothing else going out.
  const primaryItem = new Map([
    ...nodes.map((node) => [node.id, node.outputs[0]?.itemId]),
    ...rawInputs.map((raw) => [raw.id, raw.itemId]),
  ]);
  const outgoing = new Map();
  const addOut = (flow) => {
    if (!outgoing.has(flow.from)) outgoing.set(flow.from, []);
    outgoing.get(flow.from).push(flow.to);
  };
  flows.forEach((flow) => {
    if (primaryItem.get(flow.from) === flow.itemId) addOut(flow);
  });
  const onlyByproducts = new Set(flows.map((flow) => flow.from).filter((id) => !outgoing.has(id)));
  flows.forEach((flow) => {
    if (onlyByproducts.has(flow.from)) addOut(flow);
  });
  const depth = new Map();
  const onStack = new Set();
  const depthOf = (id) => {
    if (id.startsWith("output:") || id.startsWith("excess:")) return -1;
    if (depth.has(id)) return depth.get(id);
    if (onStack.has(id)) return null;
    onStack.add(id);
    let value = 0;
    (outgoing.get(id) ?? []).forEach((next) => {
      const nextDepth = depthOf(next);
      if (nextDepth !== null) value = Math.max(value, nextDepth + 1);
    });
    onStack.delete(id);
    depth.set(id, value);
    return value;
  };
  [...nodes, ...rawInputs].forEach((entry) => (entry.depth = depthOf(entry.id)));

  // Maps, not objects: the "constructor" building id would collide with
  // Object.prototype.constructor.
  const buildingTotals = new Map();
  const buildCost = new Map();
  nodes.forEach((node) => {
    if (!buildingTotals.has(node.buildingId)) {
      buildingTotals.set(node.buildingId, { id: node.buildingId, name: node.buildingName, count: 0 });
    }
    buildingTotals.get(node.buildingId).count += node.built;
    buildings[node.buildingId].buildCost.forEach(([itemId, amount]) => {
      buildCost.set(itemId, (buildCost.get(itemId) || 0) + amount * node.built);
    });
  });

  const recipeNames = new Map(nodes.map((node) => [node.id, node.recipeName]));
  const consumerName = (id) =>
    id.startsWith("output:") ? "Final output" : id.startsWith("excess:") ? "Excess" : recipeNames.get(id) ?? id;
  const itemRows = [...balance.values()].filter((entry) => entry.itemId !== "power").map((entry) => ({
    itemId: entry.itemId,
    raw: Boolean(items[entry.itemId]?.raw),
    produced: entry.produced,
    uses: entry.consumers.map((consumer) => ({ name: consumerName(consumer.id), rate: consumer.rate })),
    ...transportFor(entry.itemId, entry.produced, beltTier, pipeTier),
  }));

  const sum = (list, key) => list.reduce((total, entry) => total + entry[key], 0);
  const factoryPowerMw = sum(nodes, "powerMw");
  const extractionPowerMw = sum(rawInputs, "powerMw");
  const generatedMw = sum(nodes, "generatedMw");

  return {
    targets: targetIds.map((itemId) => ({ itemId, rate: targetRates.get(itemId) })),
    chainItems: chainInfo(),
    mode: scale === null ? "rates" : "max",
    scale,
    nodes,
    rawInputs,
    flows,
    excess,
    itemRows,
    buildingTotals: [...buildingTotals.values()],
    buildCost: [...buildCost].map(([itemId, amount]) => ({ itemId, amount })),
    factoryPowerMw,
    extractionPowerMw,
    totalPowerMw: factoryPowerMw + extractionPowerMw,
    // Only when generators are planned: what they produce, and the plants.
    generatedMw,
    generators: nodes.filter((node) => node.generator),
    powerShards: sum(nodes, "shards") + sum(rawInputs, "shards"),
    somersloops: sum(nodes, "sloops"),
    overloadedFlows: flows.filter((flow) => flow.lanes > 1).length,
  };
}
