import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  beltTiers,
  craftableItems,
  defaultRecipeFor,
  isFluid,
  items,
  miners,
  pipeTiers,
  powerOptions,
  purities,
  recipes,
  recipesForItem,
} from "../data/gameData";
import { calculateProductionPlan } from "../logic/calculateProductionPlan";
import Icon from "../components/Icon";
import ItemPicker from "../components/ItemPicker";
import SavedLibrary from "../components/SavedLibrary";
import PlanResults from "../components/PlanResults";
import {
  decodeState,
  encodeState,
  formatItemRate,
  formatNumber,
  readSaved,
  writeSaved,
} from "../utils/format";

const STORAGE_KEY = "sp-calculator";

const DEFAULT_STATE = {
  targets: [{ itemId: "reinforcedIronPlate", rate: "10" }],
  recipes: {},
  miner: "mk1",
  purity: "normal",
  clock: 1,
  sloops: {},
  belt: 6,
  pipe: 2,
  mode: "rates",
  resources: [],
  freeWater: true,
  auto: false,
  unlocked: [],
  power: "none",
};

const CLOCK_OPTIONS = [1, 1.5, 2, 2.5];
const rawItems = Object.values(items).filter((entry) => entry.raw);
const allAlternates = Object.values(recipes)
  .filter((recipe) => recipe.alt)
  .sort((a, b) => a.name.localeCompare(b.name));

// Keeps only { key: value } pairs that pass `valid` (URL data is untrusted).
function cleanMap(value, valid) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).filter(([key, entry]) => valid(key, entry)));
}

function normalizeState(raw) {
  if (!raw || !Array.isArray(raw.targets)) return DEFAULT_STATE;
  const tier = (value, tiers, fallback) =>
    tiers.some((entry) => entry.tier === value) ? value : fallback;
  return {
    targets: raw.targets
      .filter((target) => craftableItems.some((entry) => entry.id === target?.itemId))
      .map((target) => ({ itemId: target.itemId, rate: String(target.rate ?? "") })),
    recipes: cleanMap(raw.recipes, (itemId, recipeId) => Boolean(items[itemId] && recipes[recipeId])),
    miner: miners[raw.miner] ? raw.miner : DEFAULT_STATE.miner,
    purity: purities[raw.purity] ? raw.purity : DEFAULT_STATE.purity,
    clock: CLOCK_OPTIONS.includes(raw.clock) ? raw.clock : 1,
    sloops: cleanMap(raw.sloops, (recipeId, on) => Boolean(recipes[recipeId]) && on === true),
    belt: tier(raw.belt, beltTiers, DEFAULT_STATE.belt),
    pipe: tier(raw.pipe, pipeTiers, DEFAULT_STATE.pipe),
    mode: raw.mode === "max" ? "max" : "rates",
    resources: Array.isArray(raw.resources)
      ? raw.resources
          .filter((entry) => items[entry?.itemId]?.raw)
          .map((entry) => ({ itemId: entry.itemId, rate: String(entry.rate ?? "") }))
      : [],
    freeWater: raw.freeWater !== false,
    auto: raw.auto === true,
    power: powerOptions.some((option) => option.id === raw.power) ? raw.power : "none",
    unlocked: Array.isArray(raw.unlocked)
      ? [...new Set(raw.unlocked.filter((id) => recipes[id]?.alt))]
      : [],
  };
}

function describeRecipe(recipe) {
  const list = (entries) =>
    entries
      .map((entry) => `${formatItemRate(entry.rate, entry.itemId).replace("/min", "")} ${items[entry.itemId]?.name}`)
      .join(" + ");
  return `${list(recipe.inputs)} → ${list(recipe.outputs)} per min`;
}

function recipeLabel(option, itemId) {
  if (option === defaultRecipeFor(itemId)) return `${option.name} (default)`;
  return option.alt ? `Alt: ${option.name}` : option.name;
}

// One item's recipe picker. `detailed` also shows what the recipe takes and makes.
function RecipeChoice({ choice, onPick, detailed = false }) {
  const { itemId, recipeId, options } = choice;
  const current = recipes[recipeId];
  return (
    <label className={detailed ? "recipe-choice changed" : "recipe-choice"}>
      <span className="named">
        <Icon id={itemId} size={20} />
        {items[itemId].name}
      </span>
      <select
        value={recipeId}
        title={current ? describeRecipe(current) : undefined}
        onChange={(event) => onPick(itemId, event.target.value)}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {recipeLabel(option, itemId)}
          </option>
        ))}
      </select>
      {detailed && current && <span className="muted">{describeRecipe(current)}</span>}
    </label>
  );
}

export default function CalculatorPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);

  // The plan lives in the URL (?plan=...) so it can be shared; it's also kept
  // in memory so coming back from the layout planner restores it. A page
  // refresh clears both (see main.jsx).
  const urlPlan = searchParams.get("plan");
  const state = useMemo(
    () => normalizeState(urlPlan ? decodeState(urlPlan) : readSaved(STORAGE_KEY)),
    [urlPlan]
  );

  useEffect(() => writeSaved(STORAGE_KEY, state), [state]);

  // Updates build on the latest state, even when several happen before the
  // URL change re-renders the page (otherwise later edits overwrite earlier ones).
  const latestRef = useRef(state);
  useEffect(() => {
    latestRef.current = state;
  }, [state]);
  const setState = (updater) => {
    const next = typeof updater === "function" ? updater(latestRef.current) : updater;
    latestRef.current = next;
    setSearchParams({ plan: encodeState(next) }, { replace: true });
  };

  const updateTarget = (index, patch) =>
    setState((s) => ({
      ...s,
      targets: s.targets.map((target, i) => (i === index ? { ...target, ...patch } : target)),
    }));

  const plan = useMemo(
    () =>
      calculateProductionPlan({
        targets: state.targets,
        recipeChoices: state.recipes,
        minerId: state.miner,
        purityId: state.purity,
        maxClock: state.clock,
        sloops: state.sloops,
        beltTier: state.belt,
        pipeTier: state.pipe,
        mode: state.mode,
        resourceLimits: Object.fromEntries(
          state.resources.map((entry) => [entry.itemId, Number(entry.rate) || 0])
        ),
        freeWater: state.freeWater,
        autoRecipes: state.auto,
        powerSource: state.power,
        unlocked: Object.fromEntries(state.unlocked.map((id) => [id, true])),
      }),
    [state]
  );
  const maxMode = state.mode === "max";

  // Switching to max mode with no resources listed starts from what the
  // current plan uses, so there's something sensible to edit.
  const setMode = (mode) =>
    setState((s) => {
      if (mode === "max" && s.resources.length === 0 && !plan.error) {
        const resources = plan.rawInputs
          .filter((input) => !(input.itemId === "water" && s.freeWater))
          .map((input) => ({ itemId: input.itemId, rate: String(Math.ceil(input.rate)) }));
        return { ...s, mode, resources };
      }
      return { ...s, mode };
    });

  const updateResource = (index, patch) =>
    setState((s) => ({
      ...s,
      resources: s.resources.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    }));

  const hasResults = !plan.error && plan.targets.length > 0;

  // Items in the current chain that have other recipes to choose from.
  // While there's an error, keep showing the choices so it can be fixed.
  const [lastChain, setLastChain] = useState([]);
  if (plan.chainItems && plan.chainItems !== lastChain) setLastChain(plan.chainItems);
  const chain = plan.chainItems ?? lastChain;
  const recipeChoices = chain
    .map(({ itemId, recipeId }) => ({
      itemId,
      recipeId: state.recipes[itemId] ?? recipeId,
      options: recipesForItem(itemId),
    }))
    .filter(({ options }) => options.length > 1);
  const altCount = Object.keys(state.recipes).length;
  const [showRecipes, setShowRecipes] = useState(false);
  const changedChoices = recipeChoices.filter((choice) => state.recipes[choice.itemId]);
  const defaultChoices = recipeChoices.filter((choice) => !state.recipes[choice.itemId]);
  const pickRecipe = (itemId, recipeId) =>
    setState((s) => {
      const next = { ...s.recipes };
      if (recipes[recipeId] === defaultRecipeFor(itemId)) delete next[itemId];
      else next[itemId] = recipeId;
      return { ...s, recipes: next };
    });

  // Auto-pick: which alternates to list, and which the plan ended up using.
  const [showAllAlts, setShowAllAlts] = useState(false);
  const unlockedSet = new Set(state.unlocked);
  const chainSet = new Set(chain.map((entry) => entry.itemId));
  const shownAlts = showAllAlts
    ? allAlternates
    : allAlternates.filter((recipe) => recipe.outputs.some((output) => chainSet.has(output.itemId)));
  const usedRecipeIds = new Set(hasResults ? plan.nodes.map((node) => node.recipeId) : []);

  const toggleSloop = (recipeId) =>
    setState((s) => {
      const next = { ...s.sloops };
      if (next[recipeId]) delete next[recipeId];
      else next[recipeId] = true;
      return { ...s, sloops: next };
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy this link:", window.location.href);
    }
  };

  const sendToLayout = () => {
    navigate("/layout", {
      state: {
        // Inputs/outputs let the layout planner build belt manifolds.
        importPlan: plan.nodes.map((node) => ({
          buildingId: node.buildingId,
          count: node.built,
          label: `${node.recipeName} @ ${formatNumber(node.clock * 100)}%`,
          inputs: node.inputs.map(({ itemId, rate }) => ({ itemId, rate, fluid: isFluid(itemId) })),
          outputs: node.outputs.map(({ itemId, rate }) => ({ itemId, rate, fluid: isFluid(itemId) })),
        })),
      },
    });
  };

  return (
    <main className="page">
      <section className="hero compact">
        <h1>Production Calculator</h1>
      </section>

      <div className="calc-layout">
        <aside className="calc-sidebar">
          <section className="panel panel-products">
            <div className="mode-switch" role="radiogroup" aria-label="Planning mode">
              <button
                role="radio"
                aria-checked={!maxMode}
                className={!maxMode ? "active" : undefined}
                onClick={() => setMode("rates")}
              >
                Exact rates
              </button>
              <button
                role="radio"
                aria-checked={maxMode}
                className={maxMode ? "active" : undefined}
                onClick={() => setMode("max")}
              >
                Max from resources
              </button>
            </div>
            <h2>Products</h2>
            <div className="target-list">
              {state.targets.map((target, index) => {
                const rate = Number(target.rate);
                const invalid = target.rate === "" || !(rate > 0);
                return (
                  <div className="target-row" key={index}>
                    <ItemPicker
                      label="Product"
                      value={target.itemId}
                      options={craftableItems}
                      onChange={(itemId) => updateTarget(index, { itemId })}
                    />
                    <input
                      aria-label={maxMode ? "Ratio" : "Rate per minute"}
                      title={maxMode ? "Ratio" : "Rate per minute"}
                      type="number"
                      min="0"
                      step="any"
                      value={target.rate}
                      aria-invalid={invalid}
                      onChange={(event) => updateTarget(index, { rate: event.target.value })}
                    />
                    <button
                      className="icon-button"
                      title="Remove product"
                      onClick={() =>
                        setState((s) => ({ ...s, targets: s.targets.filter((_, i) => i !== index) }))
                      }
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              className="button secondary"
              onClick={() =>
                setState((s) => ({ ...s, targets: [...s.targets, { itemId: "ironPlate", rate: "30" }] }))
              }
            >
              + Add product
            </button>
            <p className="muted">
              {maxMode
                ? "Numbers are a ratio: products are made in this proportion, as much as your resources allow."
                : "Rates are items per minute."}
            </p>
          </section>

          {maxMode && (
            <section className="panel panel-resources">
              <h2>Available resources</h2>
              <div className="target-list">
                {state.resources.map((entry, index) => {
                  const invalid = entry.rate === "" || !(Number(entry.rate) >= 0);
                  return (
                    <div className="target-row" key={index}>
                      <ItemPicker
                        label="Resource"
                        value={entry.itemId}
                        options={rawItems}
                        onChange={(itemId) => updateResource(index, { itemId })}
                      />
                      <input
                        aria-label="Available per minute"
                        title={entry.itemId && items[entry.itemId].fluid ? "m³ per minute" : "Per minute"}
                        type="number"
                        min="0"
                        step="any"
                        value={entry.rate}
                        aria-invalid={invalid}
                        onChange={(event) => updateResource(index, { rate: event.target.value })}
                      />
                      <button
                        className="icon-button"
                        title="Remove resource"
                        onClick={() =>
                          setState((s) => ({ ...s, resources: s.resources.filter((_, i) => i !== index) }))
                        }
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
              <button
                className="button secondary"
                onClick={() =>
                  setState((s) => {
                    const unused = rawItems.find((raw) => !s.resources.some((entry) => entry.itemId === raw.id));
                    return { ...s, resources: [...s.resources, { itemId: (unused ?? rawItems[0]).id, rate: "120" }] };
                  })
                }
              >
                + Add resource
              </button>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={state.freeWater}
                  onChange={(event) => setState((s) => ({ ...s, freeWater: event.target.checked }))}
                />
                Unlimited water
              </label>
              <p className="muted">
                Per minute (fluids in m³/min). Tip: a pure node with a Miner Mk.3 at 100% gives 480/min;
                add up the nodes you have.
              </p>
            </section>
          )}

          <section className="panel settings panel-settings">
            <h2>Settings</h2>
            <label>
              Miner (ores)
              <select
                value={state.miner}
                onChange={(event) => setState((s) => ({ ...s, miner: event.target.value }))}
              >
                {Object.values(miners).map((miner) => (
                  <option key={miner.id} value={miner.id}>
                    {miner.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Node purity (ores and oil)
              <select
                value={state.purity}
                onChange={(event) => setState((s) => ({ ...s, purity: event.target.value }))}
              >
                {Object.values(purities).map((purity) => (
                  <option key={purity.id} value={purity.id}>
                    {purity.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Max clock speed
              <select
                value={state.clock}
                onChange={(event) => setState((s) => ({ ...s, clock: Number(event.target.value) }))}
              >
                {CLOCK_OPTIONS.map((clock) => (
                  <option key={clock} value={clock}>
                    {clock * 100}%{clock > 1 ? ` (${(clock - 1) / 0.5} shards each)` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Power the factory with
              <select
                value={state.power}
                onChange={(event) => setState((s) => ({ ...s, power: event.target.value }))}
              >
                {powerOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="settings-pair">
              <label>
                Best belt
                <select
                  value={state.belt}
                  onChange={(event) => setState((s) => ({ ...s, belt: Number(event.target.value) }))}
                >
                  {beltTiers.map((tier) => (
                    <option key={tier.tier} value={tier.tier}>
                      {tier.name} · {tier.rate}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Best pipe
                <select
                  value={state.pipe}
                  onChange={(event) => setState((s) => ({ ...s, pipe: Number(event.target.value) }))}
                >
                  {pipeTiers.map((tier) => (
                    <option key={tier.tier} value={tier.tier}>
                      {tier.name} · {tier.rate} m³
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="panel panel-recipes">
            <div className="panel-header">
              <h2>Recipes</h2>
              {!state.auto && altCount > 0 && (
                <button
                  className="link-button"
                  onClick={() => setState((s) => ({ ...s, recipes: {} }))}
                >
                  Reset
                </button>
              )}
            </div>
            <label className="check-row auto-toggle">
              <input
                type="checkbox"
                checked={state.auto}
                onChange={(event) => setState((s) => ({ ...s, auto: event.target.checked }))}
              />
              Pick the best recipes for me
            </label>
            {state.auto ? (
              <>
                <p className="muted">
                  Tick the alternates you&apos;ve unlocked. The calculator picks the mix that{" "}
                  {maxMode ? "makes the most" : "uses the fewest resources"}.
                </p>
                <div className="panel-header unlock-header">
                  <h3>
                    Unlocked alternates{" "}
                    <span className="muted">
                      ({state.unlocked.length}/{allAlternates.length})
                    </span>
                  </h3>
                  <span>
                    {/* All/None cover every alternate, not just the listed
                        ones: unlocking one can pull new items into the chain. */}
                    <button
                      className="link-button"
                      title={`Unlock all ${allAlternates.length} alternates`}
                      onClick={() => setState((s) => ({ ...s, unlocked: allAlternates.map((r) => r.id) }))}
                    >
                      All
                    </button>
                    {" · "}
                    <button
                      className="link-button"
                      title="Lock every alternate"
                      onClick={() => setState((s) => ({ ...s, unlocked: [] }))}
                    >
                      None
                    </button>
                  </span>
                </div>
                <label className="check-row small">
                  <input
                    type="checkbox"
                    checked={showAllAlts}
                    onChange={(event) => setShowAllAlts(event.target.checked)}
                  />
                  Show all {allAlternates.length}, not just ones for this plan
                </label>
                <div className="unlock-list">
                  {shownAlts.length === 0 && (
                    <p className="muted">No alternates for the items in this plan.</p>
                  )}
                  {shownAlts.map((recipe) => {
                    const used = usedRecipeIds.has(recipe.id);
                    return (
                      <label key={recipe.id} className="unlock-item" title={describeRecipe(recipe)}>
                        <input
                          type="checkbox"
                          checked={unlockedSet.has(recipe.id)}
                          onChange={() =>
                            setState((s) => ({
                              ...s,
                              unlocked: s.unlocked.includes(recipe.id)
                                ? s.unlocked.filter((id) => id !== recipe.id)
                                : [...s.unlocked, recipe.id],
                            }))
                          }
                        />
                        <Icon id={recipe.outputs[0].itemId} size={20} />
                        <span>
                          {recipe.name}
                          <span className="muted"> → {items[recipe.outputs[0].itemId].name}</span>
                        </span>
                        {used && <span className="alt-badge">USED</span>}
                      </label>
                    );
                  })}
                </div>
              </>
            ) : recipeChoices.length === 0 ? (
              <p className="muted">No other recipes for the items in this plan.</p>
            ) : (
              <>
                {/* Items with a changed recipe stay visible; the rest (all on
                    their default) fold away to keep the sidebar short. */}
                {changedChoices.map((choice) => (
                  <RecipeChoice key={choice.itemId} choice={choice} onPick={pickRecipe} detailed />
                ))}
                <button
                  className="recipe-more"
                  aria-expanded={showRecipes}
                  onClick={() => setShowRecipes((open) => !open)}
                >
                  <span>
                    {changedChoices.length ? "Other items" : "Change a recipe"}{" "}
                    <span className="muted">({defaultChoices.length} using default)</span>
                  </span>
                  <span aria-hidden="true">{showRecipes ? "▴" : "▾"}</span>
                </button>
                {showRecipes &&
                  defaultChoices.map((choice) => (
                    <RecipeChoice key={choice.itemId} choice={choice} onPick={pickRecipe} />
                  ))}
              </>
            )}
          </section>

          <section className="panel panel-saved">
            <h2>Saved plans</h2>
            <SavedLibrary
              storageKey="sp-saved-plans"
              noun="plan"
              suggestedName={state.targets
                .map((target) => `${target.rate} ${items[target.itemId]?.name ?? ""}`)
                .join(" + ")}
              getData={() => latestRef.current}
              onLoad={(data) => setState(normalizeState(data))}
            />
          </section>
        </aside>

        <div className="calc-main">
          <div className="action-bar">
            <button className="button secondary" onClick={copyLink}>
              {copied ? "Link copied ✓" : "Copy share link"}
            </button>
            <button className="button" onClick={sendToLayout} disabled={!hasResults}>
              Send to Layout Planner →
            </button>
          </div>

          {plan.error && <div className="panel error">{plan.error}</div>}
          {!plan.error && !hasResults && (
            <div className="panel">
              <p className="muted">Add a product with a rate greater than 0.</p>
            </div>
          )}
          {hasResults && <PlanResults plan={plan} onToggleSloop={toggleSloop} />}
        </div>
      </div>
    </main>
  );
}
