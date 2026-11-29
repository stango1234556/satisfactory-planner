// Satisfactory 1.0 game data, checked against satisfactory.wiki.gg.
// Rates are per minute for one building at 100% clock speed; fluids are in
// m³/min. Recipes needing sulfur, aluminum, nitrogen, packaged fluids or the
// Blender are not included yet.

// Lookup tables have no prototype, so ids like "constructor" or "toString"
// (from data or from a URL) never resolve to built-in Object properties.
export const dict = (entries) => Object.assign(Object.create(null), entries);

const item = (id, name, extra = {}) => ({ id, name, ...extra });

export const items = dict({
  // Raw resources ("extractor" picks the building that gathers them)
  ironOre: item("ironOre", "Iron Ore", { raw: true }),
  copperOre: item("copperOre", "Copper Ore", { raw: true }),
  limestone: item("limestone", "Limestone", { raw: true }),
  coal: item("coal", "Coal", { raw: true }),
  cateriumOre: item("cateriumOre", "Caterium Ore", { raw: true }),
  rawQuartz: item("rawQuartz", "Raw Quartz", { raw: true }),
  crudeOil: item("crudeOil", "Crude Oil", { raw: true, fluid: true, extractor: "oilExtractor" }),
  water: item("water", "Water", { raw: true, fluid: true, extractor: "waterExtractor" }),

  // Ingots
  ironIngot: item("ironIngot", "Iron Ingot"),
  copperIngot: item("copperIngot", "Copper Ingot"),
  cateriumIngot: item("cateriumIngot", "Caterium Ingot"),
  steelIngot: item("steelIngot", "Steel Ingot"),

  // Basic parts
  ironPlate: item("ironPlate", "Iron Plate"),
  ironRod: item("ironRod", "Iron Rod"),
  screw: item("screw", "Screw"),
  wire: item("wire", "Wire"),
  cable: item("cable", "Cable"),
  copperSheet: item("copperSheet", "Copper Sheet"),
  concrete: item("concrete", "Concrete"),
  quickwire: item("quickwire", "Quickwire"),
  silica: item("silica", "Silica"),
  quartzCrystal: item("quartzCrystal", "Quartz Crystal"),
  steelBeam: item("steelBeam", "Steel Beam"),
  steelPipe: item("steelPipe", "Steel Pipe"),

  // Oil products
  plastic: item("plastic", "Plastic"),
  rubber: item("rubber", "Rubber"),
  fuel: item("fuel", "Fuel", { fluid: true }),
  heavyOilResidue: item("heavyOilResidue", "Heavy Oil Residue", { fluid: true }),
  polymerResin: item("polymerResin", "Polymer Resin"),
  petroleumCoke: item("petroleumCoke", "Petroleum Coke"),

  // Assembled parts
  reinforcedIronPlate: item("reinforcedIronPlate", "Reinforced Iron Plate"),
  rotor: item("rotor", "Rotor"),
  modularFrame: item("modularFrame", "Modular Frame"),
  smartPlating: item("smartPlating", "Smart Plating"),
  encasedIndustrialBeam: item("encasedIndustrialBeam", "Encased Industrial Beam"),
  stator: item("stator", "Stator"),
  motor: item("motor", "Motor"),
  versatileFramework: item("versatileFramework", "Versatile Framework"),
  automatedWiring: item("automatedWiring", "Automated Wiring"),
  heavyModularFrame: item("heavyModularFrame", "Heavy Modular Frame"),

  // Electronics and advanced parts
  circuitBoard: item("circuitBoard", "Circuit Board"),
  aiLimiter: item("aiLimiter", "AI Limiter"),
  computer: item("computer", "Computer"),
  highSpeedConnector: item("highSpeedConnector", "High-Speed Connector"),
  crystalOscillator: item("crystalOscillator", "Crystal Oscillator"),
  supercomputer: item("supercomputer", "Supercomputer"),
  modularEngine: item("modularEngine", "Modular Engine"),
  adaptiveControlUnit: item("adaptiveControlUnit", "Adaptive Control Unit"),
});

// Footprints are width x length in meters (1 foundation = 8 m).
// sloopSlots: Somersloop slots; filling all of them doubles output.
export const buildings = dict({
  smelter: {
    id: "smelter",
    name: "Smelter",
    powerMw: 4,
    size: [5, 10],
    sloopSlots: 1,
    buildCost: [["ironRod", 5], ["wire", 8]],
  },
  foundry: {
    id: "foundry",
    name: "Foundry",
    powerMw: 16,
    size: [10, 10],
    sloopSlots: 2,
    buildCost: [["modularFrame", 10], ["rotor", 10], ["concrete", 20]],
  },
  constructor: {
    id: "constructor",
    name: "Constructor",
    powerMw: 4,
    size: [8, 10],
    sloopSlots: 1,
    buildCost: [["reinforcedIronPlate", 2], ["cable", 8]],
  },
  assembler: {
    id: "assembler",
    name: "Assembler",
    powerMw: 15,
    size: [9, 16],
    sloopSlots: 2,
    buildCost: [["reinforcedIronPlate", 8], ["rotor", 4], ["cable", 10]],
  },
  manufacturer: {
    id: "manufacturer",
    name: "Manufacturer",
    powerMw: 55,
    size: [18, 20],
    sloopSlots: 4,
    buildCost: [["motor", 10], ["modularFrame", 20], ["plastic", 50], ["cable", 50]],
  },
  refinery: {
    id: "refinery",
    name: "Refinery",
    powerMw: 30,
    size: [10, 22],
    sloopSlots: 2,
    buildCost: [["motor", 10], ["encasedIndustrialBeam", 10], ["steelPipe", 30], ["copperSheet", 20]],
  },
});

// Extraction rates are for a Normal purity node at 100% clock speed.
export const miners = dict({
  mk1: { id: "mk1", name: "Miner Mk.1", rate: 60, powerMw: 5 },
  mk2: { id: "mk2", name: "Miner Mk.2", rate: 120, powerMw: 15 },
  mk3: { id: "mk3", name: "Miner Mk.3", rate: 240, powerMw: 45 },
});

// Fluid extractors. Oil wells have purities like ore nodes; water does not.
export const extractors = dict({
  oilExtractor: {
    id: "oilExtractor",
    name: "Oil Extractor",
    rate: 120,
    powerMw: 40,
    usesPurity: true,
    size: [8, 14],
    buildCost: [["motor", 15], ["encasedIndustrialBeam", 20], ["cable", 60]],
  },
  waterExtractor: {
    id: "waterExtractor",
    name: "Water Extractor",
    rate: 120,
    powerMw: 20,
    usesPurity: false,
    size: [20, 19.5],
    buildCost: [["copperSheet", 20], ["reinforcedIronPlate", 10], ["rotor", 10]],
  },
});

// Total extraction available on the whole map per minute (every node at
// Miner Mk.3 / 250%, per the wiki's Resource Node page). Only used as
// relative scarcity when the calculator chooses between recipes.
export const mapTotals = dict({
  ironOre: 92100,
  copperOre: 36900,
  limestone: 69300,
  coal: 42300,
  cateriumOre: 15000,
  rawQuartz: 13500,
  crudeOil: 12600,
});

export const purities = dict({
  impure: { id: "impure", name: "Impure", multiplier: 0.5 },
  normal: { id: "normal", name: "Normal", multiplier: 1 },
  pure: { id: "pure", name: "Pure", multiplier: 2 },
});

// Max throughput of one belt / pipe.
export const beltTiers = [
  { tier: 1, name: "Mk.1", rate: 60 },
  { tier: 2, name: "Mk.2", rate: 120 },
  { tier: 3, name: "Mk.3", rate: 270 },
  { tier: 4, name: "Mk.4", rate: 480 },
  { tier: 5, name: "Mk.5", rate: 780 },
  { tier: 6, name: "Mk.6", rate: 1200 },
];
export const pipeTiers = [
  { tier: 1, name: "Mk.1", rate: 300 },
  { tier: 2, name: "Mk.2", rate: 600 },
];

// Power scales with clock speed ^ log2(2.5) in 1.0.
export const POWER_EXPONENT = Math.log2(2.5);

// kind: "default" (the item's main recipe, id = item id), "base" (other
// recipes available without hard drives) or "alt" (hard drive alternates).
const recipe = (id, name, buildingId, inputs, outputs, kind = "default") => ({
  id,
  name,
  buildingId,
  alt: kind === "alt",
  inputs: inputs.map(([itemId, rate]) => ({ itemId, rate })),
  outputs: outputs.map(([itemId, rate]) => ({ itemId, rate })),
});

const alt = (...args) => recipe(...args, "alt");
const base = (...args) => recipe(...args, "base");

const recipeList = [
  // Default recipes (id = the item they produce)
  recipe("ironIngot", "Iron Ingot", "smelter", [["ironOre", 30]], [["ironIngot", 30]]),
  recipe("copperIngot", "Copper Ingot", "smelter", [["copperOre", 30]], [["copperIngot", 30]]),
  recipe("cateriumIngot", "Caterium Ingot", "smelter", [["cateriumOre", 45]], [["cateriumIngot", 15]]),
  recipe("steelIngot", "Steel Ingot", "foundry", [["ironOre", 45], ["coal", 45]], [["steelIngot", 45]]),
  recipe("ironPlate", "Iron Plate", "constructor", [["ironIngot", 30]], [["ironPlate", 20]]),
  recipe("ironRod", "Iron Rod", "constructor", [["ironIngot", 15]], [["ironRod", 15]]),
  recipe("screw", "Screw", "constructor", [["ironRod", 10]], [["screw", 40]]),
  recipe("wire", "Wire", "constructor", [["copperIngot", 15]], [["wire", 30]]),
  recipe("cable", "Cable", "constructor", [["wire", 60]], [["cable", 30]]),
  recipe("copperSheet", "Copper Sheet", "constructor", [["copperIngot", 20]], [["copperSheet", 10]]),
  recipe("concrete", "Concrete", "constructor", [["limestone", 45]], [["concrete", 15]]),
  recipe("quickwire", "Quickwire", "constructor", [["cateriumIngot", 12]], [["quickwire", 60]]),
  recipe("silica", "Silica", "constructor", [["rawQuartz", 22.5]], [["silica", 37.5]]),
  recipe("quartzCrystal", "Quartz Crystal", "constructor", [["rawQuartz", 37.5]], [["quartzCrystal", 22.5]]),
  recipe("steelBeam", "Steel Beam", "constructor", [["steelIngot", 60]], [["steelBeam", 15]]),
  recipe("steelPipe", "Steel Pipe", "constructor", [["steelIngot", 30]], [["steelPipe", 20]]),
  recipe("reinforcedIronPlate", "Reinforced Iron Plate", "assembler", [["ironPlate", 30], ["screw", 60]], [["reinforcedIronPlate", 5]]),
  recipe("rotor", "Rotor", "assembler", [["ironRod", 20], ["screw", 100]], [["rotor", 4]]),
  recipe("modularFrame", "Modular Frame", "assembler", [["reinforcedIronPlate", 3], ["ironRod", 12]], [["modularFrame", 2]]),
  recipe("smartPlating", "Smart Plating", "assembler", [["reinforcedIronPlate", 2], ["rotor", 2]], [["smartPlating", 2]]),
  recipe("encasedIndustrialBeam", "Encased Industrial Beam", "assembler", [["steelBeam", 18], ["concrete", 36]], [["encasedIndustrialBeam", 6]]),
  recipe("stator", "Stator", "assembler", [["steelPipe", 15], ["wire", 40]], [["stator", 5]]),
  recipe("motor", "Motor", "assembler", [["rotor", 10], ["stator", 10]], [["motor", 5]]),
  recipe("versatileFramework", "Versatile Framework", "assembler", [["modularFrame", 2.5], ["steelBeam", 30]], [["versatileFramework", 5]]),
  recipe("automatedWiring", "Automated Wiring", "assembler", [["stator", 2.5], ["cable", 50]], [["automatedWiring", 2.5]]),
  recipe("heavyModularFrame", "Heavy Modular Frame", "manufacturer", [["modularFrame", 10], ["steelPipe", 40], ["encasedIndustrialBeam", 10], ["screw", 240]], [["heavyModularFrame", 2]]),

  // Oil processing (Refinery). Several recipes have a second product.
  recipe("plastic", "Plastic", "refinery", [["crudeOil", 30]], [["plastic", 20], ["heavyOilResidue", 10]]),
  recipe("rubber", "Rubber", "refinery", [["crudeOil", 30]], [["rubber", 20], ["heavyOilResidue", 20]]),
  recipe("fuel", "Fuel", "refinery", [["crudeOil", 60]], [["fuel", 40], ["polymerResin", 30]]),
  recipe("petroleumCoke", "Petroleum Coke", "refinery", [["heavyOilResidue", 40]], [["petroleumCoke", 120]]),
  base("residualPlastic", "Residual Plastic", "refinery", [["polymerResin", 60], ["water", 20]], [["plastic", 20]]),
  base("residualRubber", "Residual Rubber", "refinery", [["polymerResin", 40], ["water", 40]], [["rubber", 20]]),
  base("residualFuel", "Residual Fuel", "refinery", [["heavyOilResidue", 60]], [["fuel", 40]]),

  // Electronics and advanced parts
  recipe("circuitBoard", "Circuit Board", "assembler", [["copperSheet", 15], ["plastic", 30]], [["circuitBoard", 7.5]]),
  recipe("aiLimiter", "AI Limiter", "assembler", [["copperSheet", 25], ["quickwire", 100]], [["aiLimiter", 5]]),
  recipe("computer", "Computer", "manufacturer", [["circuitBoard", 10], ["cable", 20], ["plastic", 40]], [["computer", 2.5]]),
  recipe("highSpeedConnector", "High-Speed Connector", "manufacturer", [["quickwire", 210], ["cable", 37.5], ["circuitBoard", 3.75]], [["highSpeedConnector", 3.75]]),
  recipe("crystalOscillator", "Crystal Oscillator", "manufacturer", [["quartzCrystal", 18], ["cable", 14], ["reinforcedIronPlate", 2.5]], [["crystalOscillator", 1]]),
  recipe("supercomputer", "Supercomputer", "manufacturer", [["computer", 7.5], ["aiLimiter", 3.75], ["highSpeedConnector", 5.625], ["plastic", 52.5]], [["supercomputer", 1.875]]),
  recipe("modularEngine", "Modular Engine", "manufacturer", [["motor", 2], ["rubber", 15], ["smartPlating", 2]], [["modularEngine", 1]]),
  recipe("adaptiveControlUnit", "Adaptive Control Unit", "manufacturer", [["automatedWiring", 5], ["circuitBoard", 5], ["heavyModularFrame", 1], ["computer", 2]], [["adaptiveControlUnit", 1]]),

  // Alternate recipes (unlocked from hard drives in-game)
  alt("altIronAlloyIngot", "Iron Alloy Ingot", "foundry", [["ironOre", 40], ["copperOre", 10]], [["ironIngot", 75]]),
  alt("altBasicIronIngot", "Basic Iron Ingot", "foundry", [["ironOre", 25], ["limestone", 40]], [["ironIngot", 50]]),
  alt("altPureIronIngot", "Pure Iron Ingot", "refinery", [["ironOre", 35], ["water", 20]], [["ironIngot", 65]]),
  alt("altCopperAlloyIngot", "Copper Alloy Ingot", "foundry", [["copperOre", 50], ["ironOre", 50]], [["copperIngot", 100]]),
  alt("altPureCopperIngot", "Pure Copper Ingot", "refinery", [["copperOre", 15], ["water", 10]], [["copperIngot", 37.5]]),
  alt("altTemperedCopperIngot", "Tempered Copper Ingot", "foundry", [["copperOre", 25], ["petroleumCoke", 40]], [["copperIngot", 60]]),
  alt("altPureCateriumIngot", "Pure Caterium Ingot", "refinery", [["cateriumOre", 24], ["water", 24]], [["cateriumIngot", 12]]),
  alt("altTemperedCateriumIngot", "Tempered Caterium Ingot", "foundry", [["cateriumOre", 45], ["petroleumCoke", 15]], [["cateriumIngot", 22.5]]),
  alt("altSolidSteelIngot", "Solid Steel Ingot", "foundry", [["ironIngot", 40], ["coal", 40]], [["steelIngot", 60]]),
  alt("altSteelCastPlate", "Steel Cast Plate", "foundry", [["ironIngot", 15], ["steelIngot", 15]], [["ironPlate", 45]]),
  alt("altCoatedIronPlate", "Coated Iron Plate", "assembler", [["ironIngot", 37.5], ["plastic", 7.5]], [["ironPlate", 75]]),
  alt("altSteelRod", "Steel Rod", "constructor", [["steelIngot", 12]], [["ironRod", 48]]),
  alt("altCastScrew", "Cast Screw", "constructor", [["ironIngot", 12.5]], [["screw", 50]]),
  alt("altSteelScrew", "Steel Screw", "constructor", [["steelBeam", 5]], [["screw", 260]]),
  alt("altIronWire", "Iron Wire", "constructor", [["ironIngot", 12.5]], [["wire", 22.5]]),
  alt("altCateriumWire", "Caterium Wire", "constructor", [["cateriumIngot", 15]], [["wire", 120]]),
  alt("altFusedWire", "Fused Wire", "assembler", [["copperIngot", 12], ["cateriumIngot", 3]], [["wire", 90]]),
  alt("altCoatedCable", "Coated Cable", "refinery", [["wire", 37.5], ["heavyOilResidue", 15]], [["cable", 67.5]]),
  alt("altInsulatedCable", "Insulated Cable", "assembler", [["wire", 45], ["rubber", 30]], [["cable", 100]]),
  alt("altQuickwireCable", "Quickwire Cable", "assembler", [["quickwire", 7.5], ["rubber", 5]], [["cable", 27.5]]),
  alt("altSteamedCopperSheet", "Steamed Copper Sheet", "refinery", [["copperIngot", 22.5], ["water", 22.5]], [["copperSheet", 22.5]]),
  alt("altFineConcrete", "Fine Concrete", "assembler", [["silica", 15], ["limestone", 60]], [["concrete", 50]]),
  alt("altRubberConcrete", "Rubber Concrete", "assembler", [["limestone", 100], ["rubber", 20]], [["concrete", 90]]),
  alt("altWetConcrete", "Wet Concrete", "refinery", [["limestone", 120], ["water", 100]], [["concrete", 80]]),
  alt("altFusedQuickwire", "Fused Quickwire", "assembler", [["cateriumIngot", 7.5], ["copperIngot", 37.5]], [["quickwire", 90]]),
  alt("altCheapSilica", "Cheap Silica", "assembler", [["rawQuartz", 22.5], ["limestone", 37.5]], [["silica", 52.5]]),
  alt("altFusedQuartzCrystal", "Fused Quartz Crystal", "foundry", [["rawQuartz", 75], ["coal", 36]], [["quartzCrystal", 54]]),
  alt("altPureQuartzCrystal", "Pure Quartz Crystal", "refinery", [["rawQuartz", 67.5], ["water", 37.5]], [["quartzCrystal", 52.5]]),
  alt("altIronPipe", "Iron Pipe", "constructor", [["ironIngot", 100]], [["steelPipe", 25]]),
  alt("altMoldedBeam", "Molded Beam", "foundry", [["steelIngot", 120], ["concrete", 80]], [["steelBeam", 45]]),
  alt("altBoltedIronPlate", "Bolted Iron Plate", "assembler", [["ironPlate", 90], ["screw", 250]], [["reinforcedIronPlate", 15]]),
  alt("altStitchedIronPlate", "Stitched Iron Plate", "assembler", [["ironPlate", 18.75], ["wire", 37.5]], [["reinforcedIronPlate", 5.625]]),
  alt("altCopperRotor", "Copper Rotor", "assembler", [["copperSheet", 22.5], ["screw", 195]], [["rotor", 11.25]]),
  alt("altSteelRotor", "Steel Rotor", "assembler", [["steelPipe", 10], ["wire", 30]], [["rotor", 5]]),
  alt("altBoltedFrame", "Bolted Frame", "assembler", [["reinforcedIronPlate", 7.5], ["screw", 140]], [["modularFrame", 5]]),
  alt("altSteeledFrame", "Steeled Frame", "assembler", [["reinforcedIronPlate", 2], ["steelPipe", 10]], [["modularFrame", 3]]),
  alt("altPlasticSmartPlating", "Plastic Smart Plating", "manufacturer", [["reinforcedIronPlate", 2.5], ["rotor", 2.5], ["plastic", 7.5]], [["smartPlating", 5]]),
  alt("altEncasedIndustrialPipe", "Encased Industrial Pipe", "assembler", [["steelPipe", 24], ["concrete", 20]], [["encasedIndustrialBeam", 4]]),
  alt("altQuickwireStator", "Quickwire Stator", "assembler", [["steelPipe", 16], ["quickwire", 60]], [["stator", 8]]),
  alt("altRigorMotor", "Rigor Motor", "manufacturer", [["rotor", 3.75], ["stator", 3.75], ["crystalOscillator", 1.25]], [["motor", 7.5]]),
  alt("altHeavyEncasedFrame", "Heavy Encased Frame", "manufacturer", [["modularFrame", 7.5], ["encasedIndustrialBeam", 9.375], ["steelPipe", 33.75], ["concrete", 20.625]], [["heavyModularFrame", 2.8125]]),
  alt("altRecycledPlastic", "Recycled Plastic", "refinery", [["rubber", 30], ["fuel", 30]], [["plastic", 60]]),
  alt("altRecycledRubber", "Recycled Rubber", "refinery", [["plastic", 30], ["fuel", 30]], [["rubber", 60]]),
  alt("altHeavyOilResidue", "Heavy Oil Residue", "refinery", [["crudeOil", 30]], [["heavyOilResidue", 40], ["polymerResin", 20]]),
  alt("altPolymerResin", "Polymer Resin", "refinery", [["crudeOil", 60]], [["polymerResin", 130], ["heavyOilResidue", 20]]),
  alt("altCateriumCircuitBoard", "Caterium Circuit Board", "assembler", [["plastic", 12.5], ["quickwire", 37.5]], [["circuitBoard", 8.75]]),
  alt("altElectrodeCircuitBoard", "Electrode Circuit Board", "assembler", [["rubber", 20], ["petroleumCoke", 40]], [["circuitBoard", 5]]),
  alt("altSiliconCircuitBoard", "Silicon Circuit Board", "assembler", [["copperSheet", 27.5], ["silica", 27.5]], [["circuitBoard", 12.5]]),
  alt("altPlasticAiLimiter", "Plastic AI Limiter", "assembler", [["quickwire", 120], ["plastic", 28]], [["aiLimiter", 8]]),
  alt("altCateriumComputer", "Caterium Computer", "manufacturer", [["circuitBoard", 15], ["quickwire", 52.5], ["rubber", 22.5]], [["computer", 3.75]]),
  alt("altCrystalComputer", "Crystal Computer", "assembler", [["circuitBoard", 5], ["crystalOscillator", 5 / 3]], [["computer", 10 / 3]]),
  alt("altSiliconHighSpeedConnector", "Silicon High-Speed Connector", "manufacturer", [["quickwire", 90], ["silica", 37.5], ["circuitBoard", 3]], [["highSpeedConnector", 3]]),
  alt("altInsulatedCrystalOscillator", "Insulated Crystal Oscillator", "manufacturer", [["quartzCrystal", 18.75], ["rubber", 13.125], ["aiLimiter", 1.875]], [["crystalOscillator", 1.875]]),
];

export const recipes = dict(Object.fromEntries(recipeList.map((r) => [r.id, r])));

// Items made mainly as a byproduct have no recipe of their own name; these
// are the recipes used for them unless the player picks another.
const DEFAULT_OVERRIDES = dict({
  heavyOilResidue: "rubber",
  polymerResin: "fuel",
});

export function defaultRecipeFor(itemId) {
  const override = DEFAULT_OVERRIDES[itemId];
  if (override) return recipes[override];
  return recipes[itemId] && !recipes[itemId].alt ? recipes[itemId] : null;
}

// All recipes that output an item: the default first, then other
// non-alternate recipes, then alternates.
export function recipesForItem(itemId) {
  const fallback = defaultRecipeFor(itemId);
  const rank = (r) => (r === fallback ? 0 : r.alt ? 2 : 1);
  return recipeList
    .filter((r) => r.outputs.some((output) => output.itemId === itemId))
    .sort((a, b) => rank(a) - rank(b));
}

export const craftableItems = Object.values(items)
  .filter((entry) => defaultRecipeFor(entry.id))
  .sort((a, b) => a.name.localeCompare(b.name));

export const isFluid = (itemId) => Boolean(items[itemId]?.fluid);
