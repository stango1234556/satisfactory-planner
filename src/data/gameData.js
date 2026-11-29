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
  sulfur: item("sulfur", "Sulfur", { raw: true }),
  bauxite: item("bauxite", "Bauxite", { raw: true }),
  uranium: item("uranium", "Uranium", { raw: true }),
  sam: item("sam", "SAM", { raw: true }),
  nitrogenGas: item("nitrogenGas", "Nitrogen Gas", { raw: true, fluid: true, extractor: "wellExtractor" }),
  // Not mined: gathered by hand (power slugs) or left over from nuclear power.
  powerShard: item("powerShard", "Power Shard", { raw: true, collected: "Power slugs" }),
  uraniumWaste: item("uraniumWaste", "Uranium Waste", { raw: true, collected: "Nuclear Power Plant waste" }),
  plutoniumWaste: item("plutoniumWaste", "Plutonium Waste", { raw: true, collected: "Nuclear Power Plant waste" }),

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

  // Sulfur, fuels and packaging
  blackPowder: item("blackPowder", "Black Powder"),
  compactedCoal: item("compactedCoal", "Compacted Coal"),
  smokelessPowder: item("smokelessPowder", "Smokeless Powder"),
  turbofuel: item("turbofuel", "Turbofuel", { fluid: true }),
  rocketFuel: item("rocketFuel", "Rocket Fuel", { fluid: true }),
  ionizedFuel: item("ionizedFuel", "Ionized Fuel", { fluid: true }),
  sulfuricAcid: item("sulfuricAcid", "Sulfuric Acid", { fluid: true }),
  nitricAcid: item("nitricAcid", "Nitric Acid", { fluid: true }),
  emptyCanister: item("emptyCanister", "Empty Canister"),
  emptyFluidTank: item("emptyFluidTank", "Empty Fluid Tank"),
  packagedWater: item("packagedWater", "Packaged Water"),
  packagedOil: item("packagedOil", "Packaged Oil"),
  packagedFuel: item("packagedFuel", "Packaged Fuel"),
  packagedHeavyOilResidue: item("packagedHeavyOilResidue", "Packaged Heavy Oil Residue"),
  packagedTurbofuel: item("packagedTurbofuel", "Packaged Turbofuel"),
  packagedRocketFuel: item("packagedRocketFuel", "Packaged Rocket Fuel"),
  packagedIonizedFuel: item("packagedIonizedFuel", "Packaged Ionized Fuel"),
  packagedAluminaSolution: item("packagedAluminaSolution", "Packaged Alumina Solution"),
  packagedSulfuricAcid: item("packagedSulfuricAcid", "Packaged Sulfuric Acid"),
  packagedNitrogenGas: item("packagedNitrogenGas", "Packaged Nitrogen Gas"),
  packagedNitricAcid: item("packagedNitricAcid", "Packaged Nitric Acid"),

  // Aluminum
  aluminaSolution: item("aluminaSolution", "Alumina Solution", { fluid: true }),
  aluminumScrap: item("aluminumScrap", "Aluminum Scrap"),
  aluminumIngot: item("aluminumIngot", "Aluminum Ingot"),
  alcladAluminumSheet: item("alcladAluminumSheet", "Alclad Aluminum Sheet"),
  aluminumCasing: item("aluminumCasing", "Aluminum Casing"),
  battery: item("battery", "Battery"),
  heatSink: item("heatSink", "Heat Sink"),
  coolingSystem: item("coolingSystem", "Cooling System"),
  radioControlUnit: item("radioControlUnit", "Radio Control Unit"),

  // Late-game parts and nuclear
  fusedModularFrame: item("fusedModularFrame", "Fused Modular Frame"),
  turboMotor: item("turboMotor", "Turbo Motor"),
  electromagneticControlRod: item("electromagneticControlRod", "Electromagnetic Control Rod"),
  pressureConversionCube: item("pressureConversionCube", "Pressure Conversion Cube"),
  magneticFieldGenerator: item("magneticFieldGenerator", "Magnetic Field Generator"),
  thermalPropulsionRocket: item("thermalPropulsionRocket", "Thermal Propulsion Rocket"),
  assemblyDirectorSystem: item("assemblyDirectorSystem", "Assembly Director System"),
  encasedUraniumCell: item("encasedUraniumCell", "Encased Uranium Cell"),
  uraniumFuelRod: item("uraniumFuelRod", "Uranium Fuel Rod"),
  nonFissileUranium: item("nonFissileUranium", "Non-Fissile Uranium"),
  plutoniumPellet: item("plutoniumPellet", "Plutonium Pellet"),
  encasedPlutoniumCell: item("encasedPlutoniumCell", "Encased Plutonium Cell"),
  plutoniumFuelRod: item("plutoniumFuelRod", "Plutonium Fuel Rod"),
  copperPowder: item("copperPowder", "Copper Powder"),
  nuclearPasta: item("nuclearPasta", "Nuclear Pasta"),

  // SAM, Ficsite and quantum tech
  reanimatedSam: item("reanimatedSam", "Reanimated SAM"),
  ficsiteIngot: item("ficsiteIngot", "Ficsite Ingot"),
  ficsiteTrigon: item("ficsiteTrigon", "Ficsite Trigon"),
  diamonds: item("diamonds", "Diamonds"),
  timeCrystal: item("timeCrystal", "Time Crystal"),
  darkMatterResidue: item("darkMatterResidue", "Dark Matter Residue", { fluid: true }),
  darkMatterCrystal: item("darkMatterCrystal", "Dark Matter Crystal"),
  excitedPhotonicMatter: item("excitedPhotonicMatter", "Excited Photonic Matter", { fluid: true }),
  samFluctuator: item("samFluctuator", "SAM Fluctuator"),
  singularityCell: item("singularityCell", "Singularity Cell"),
  superpositionOscillator: item("superpositionOscillator", "Superposition Oscillator"),
  neuralQuantumProcessor: item("neuralQuantumProcessor", "Neural-Quantum Processor"),
  aiExpansionServer: item("aiExpansionServer", "AI Expansion Server"),
  alienPowerMatrix: item("alienPowerMatrix", "Alien Power Matrix"),
  biochemicalSculptor: item("biochemicalSculptor", "Biochemical Sculptor"),
  ballisticWarpDrive: item("ballisticWarpDrive", "Ballistic Warp Drive"),
  ficsonium: item("ficsonium", "Ficsonium"),
  ficsoniumFuelRod: item("ficsoniumFuelRod", "Ficsonium Fuel Rod"),

  // Power, used only when the calculator plans generators (MW, not an item)
  power: item("power", "Power", { virtual: true }),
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
  blender: {
    id: "blender",
    name: "Blender",
    powerMw: 75,
    size: [18, 16],
    sloopSlots: 4,
    buildCost: [["computer", 10], ["heavyModularFrame", 10], ["motor", 20], ["aluminumCasing", 50]],
  },
  packager: {
    id: "packager",
    name: "Packager",
    powerMw: 10,
    size: [8, 8],
    sloopSlots: 0,
    buildCost: [["steelBeam", 20], ["rubber", 10], ["plastic", 10]],
  },
  // Variable-power buildings use their average draw (recipes can override).
  particleAccelerator: {
    id: "particleAccelerator",
    name: "Particle Accelerator",
    powerMw: 500,
    size: [24, 38],
    sloopSlots: 4,
    buildCost: [["turboMotor", 10], ["supercomputer", 10], ["fusedModularFrame", 25], ["coolingSystem", 50], ["quickwire", 500]],
  },
  converter: {
    id: "converter",
    name: "Converter",
    powerMw: 250,
    size: [16, 16],
    sloopSlots: 2,
    buildCost: [["fusedModularFrame", 10], ["coolingSystem", 25], ["radioControlUnit", 50], ["samFluctuator", 100]],
  },
  quantumEncoder: {
    id: "quantumEncoder",
    name: "Quantum Encoder",
    powerMw: 1000,
    size: [22, 50],
    sloopSlots: 4,
    buildCost: [["turboMotor", 20], ["supercomputer", 20], ["coolingSystem", 50], ["timeCrystal", 50], ["ficsiteTrigon", 100]],
  },

  // Generators: `generates` MW at 100% instead of using power.
  coalGenerator: {
    id: "coalGenerator",
    name: "Coal Generator",
    powerMw: 0,
    generates: 75,
    size: [10, 26],
    sloopSlots: 0,
    buildCost: [["reinforcedIronPlate", 20], ["rotor", 10], ["cable", 30]],
  },
  fuelGenerator: {
    id: "fuelGenerator",
    name: "Fuel Generator",
    powerMw: 0,
    generates: 250,
    size: [20, 20],
    sloopSlots: 0,
    buildCost: [["motor", 15], ["encasedIndustrialBeam", 15], ["copperSheet", 30], ["rubber", 50], ["quickwire", 50]],
  },
  nuclearPlant: {
    id: "nuclearPlant",
    name: "Nuclear Power Plant",
    powerMw: 0,
    generates: 2500,
    size: [36, 43],
    sloopSlots: 0,
    buildCost: [["supercomputer", 10], ["heavyModularFrame", 25], ["alcladAluminumSheet", 100], ["cable", 200], ["concrete", 250]],
  },
  geothermalGenerator: {
    id: "geothermalGenerator",
    name: "Geothermal Generator",
    powerMw: 0,
    generates: 200, // average on a normal geyser (100 impure, 400 pure)
    size: [19, 20],
    sloopSlots: 0,
    buildCost: [["motor", 10], ["modularFrame", 25], ["highSpeedConnector", 25], ["copperSheet", 50], ["wire", 250]],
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
  // Nitrogen comes from resource wells: one Pressurizer (150 MW) per well
  // powers several unpowered extractors on its satellite nodes.
  wellExtractor: {
    id: "wellExtractor",
    name: "Resource Well Extractor",
    rate: 60,
    powerMw: 0,
    usesPurity: true,
    size: [4, 4],
    buildCost: [["steelBeam", 10], ["aluminumCasing", 10]],
  },
});

// What the calculator can build to power the factory, and the fuel each uses
// per generator at 100% (from the wiki's generator pages).
export const powerOptions = [
  { id: "none", name: "Don't plan power" },
  { id: "coal", name: "Coal Generator · Coal", building: "coalGenerator", inputs: [["coal", 15], ["water", 45]] },
  { id: "compactedCoal", name: "Coal Generator · Compacted Coal", building: "coalGenerator", inputs: [["compactedCoal", 7.142857], ["water", 45]] },
  { id: "petroleumCoke", name: "Coal Generator · Petroleum Coke", building: "coalGenerator", inputs: [["petroleumCoke", 25], ["water", 45]] },
  { id: "fuel", name: "Fuel Generator · Fuel", building: "fuelGenerator", inputs: [["fuel", 20]] },
  { id: "turbofuel", name: "Fuel Generator · Turbofuel", building: "fuelGenerator", inputs: [["turbofuel", 7.5]] },
  { id: "rocketFuel", name: "Fuel Generator · Rocket Fuel", building: "fuelGenerator", inputs: [["rocketFuel", 4.166667]] },
  { id: "ionizedFuel", name: "Fuel Generator · Ionized Fuel", building: "fuelGenerator", inputs: [["ionizedFuel", 3]] },
  { id: "uranium", name: "Nuclear · Uranium Fuel Rods", building: "nuclearPlant", inputs: [["uraniumFuelRod", 0.2], ["water", 240]], waste: [["uraniumWaste", 10]] },
  { id: "plutonium", name: "Nuclear · Plutonium Fuel Rods", building: "nuclearPlant", inputs: [["plutoniumFuelRod", 0.1], ["water", 240]], waste: [["plutoniumWaste", 1]] },
  { id: "ficsonium", name: "Nuclear · Ficsonium Fuel Rods", building: "nuclearPlant", inputs: [["ficsoniumFuelRod", 1], ["water", 240]] },
  { id: "geothermal", name: "Geothermal (normal geyser)", building: "geothermalGenerator", inputs: [] },
];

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
  sulfur: 10800,
  bauxite: 12300,
  uranium: 2100,
  sam: 10200,
  nitrogenGas: 12000,
  // Not on the map; weighted as very scarce so the solver avoids them.
  powerShard: 300,
  uraniumWaste: 3000,
  plutoniumWaste: 3000,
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

  // Sulfur and fuels
  recipe("blackPowder", "Black Powder", "assembler", [["coal", 15], ["sulfur", 15]], [["blackPowder", 30]]),
  alt("altFineBlackPowder", "Fine Black Powder", "assembler", [["sulfur", 7.5], ["compactedCoal", 15]], [["blackPowder", 45]]),
  recipe("compactedCoal", "Compacted Coal", "assembler", [["coal", 25], ["sulfur", 25]], [["compactedCoal", 25]]),
  recipe("smokelessPowder", "Smokeless Powder", "refinery", [["blackPowder", 20], ["heavyOilResidue", 10]], [["smokelessPowder", 20]]),
  recipe("turbofuel", "Turbofuel", "refinery", [["fuel", 22.5], ["compactedCoal", 15]], [["turbofuel", 18.75]]),
  alt("altTurboBlendFuel", "Turbo Blend Fuel", "blender", [["fuel", 15], ["heavyOilResidue", 30], ["sulfur", 22.5], ["petroleumCoke", 22.5]], [["turbofuel", 45]]),
  alt("altTurboHeavyFuel", "Turbo Heavy Fuel", "refinery", [["heavyOilResidue", 37.5], ["compactedCoal", 30]], [["turbofuel", 30]]),
  recipe("rocketFuel", "Rocket Fuel", "blender", [["turbofuel", 60], ["nitricAcid", 10]], [["rocketFuel", 100], ["compactedCoal", 10]]),
  alt("altNitroRocketFuel", "Nitro Rocket Fuel", "blender", [["fuel", 100], ["nitrogenGas", 75], ["sulfur", 100], ["coal", 50]], [["rocketFuel", 150], ["compactedCoal", 25]]),
  recipe("ionizedFuel", "Ionized Fuel", "refinery", [["rocketFuel", 40], ["powerShard", 2.5]], [["ionizedFuel", 40], ["compactedCoal", 5]]),
  alt("altDarkIonFuel", "Dark-Ion Fuel", "converter", [["packagedRocketFuel", 240], ["darkMatterCrystal", 80]], [["ionizedFuel", 200], ["compactedCoal", 40]]),
  alt("altDilutedFuel", "Diluted Fuel", "blender", [["heavyOilResidue", 50], ["water", 100]], [["fuel", 100]]),
  recipe("sulfuricAcid", "Sulfuric Acid", "refinery", [["sulfur", 50], ["water", 50]], [["sulfuricAcid", 50]]),
  recipe("nitricAcid", "Nitric Acid", "blender", [["nitrogenGas", 120], ["water", 30], ["ironPlate", 10]], [["nitricAcid", 30]]),
  alt("altLeachedCopperIngot", "Leached Copper Ingot", "refinery", [["copperOre", 45], ["sulfuricAcid", 25]], [["copperIngot", 110]]),
  alt("altLeachedIronIngot", "Leached Iron Ingot", "refinery", [["ironOre", 50], ["sulfuricAcid", 10]], [["ironIngot", 100]]),
  alt("altLeachedCateriumIngot", "Leached Caterium Ingot", "refinery", [["cateriumOre", 54], ["sulfuricAcid", 30]], [["cateriumIngot", 36]]),

  // Packaging (Packager). Packing is each packaged item's recipe; unpacking
  // is an extra way to get the fluid back.
  recipe("emptyCanister", "Empty Canister", "constructor", [["plastic", 30]], [["emptyCanister", 60]]),
  alt("altCoatedIronCanister", "Coated Iron Canister", "assembler", [["ironPlate", 30], ["copperSheet", 15]], [["emptyCanister", 60]]),
  alt("altSteelCanister", "Steel Canister", "constructor", [["steelIngot", 40]], [["emptyCanister", 40]]),
  recipe("emptyFluidTank", "Empty Fluid Tank", "constructor", [["aluminumIngot", 60]], [["emptyFluidTank", 60]]),
  recipe("packagedWater", "Packaged Water", "packager", [["water", 60], ["emptyCanister", 60]], [["packagedWater", 60]]),
  recipe("packagedOil", "Packaged Oil", "packager", [["crudeOil", 30], ["emptyCanister", 30]], [["packagedOil", 30]]),
  recipe("packagedFuel", "Packaged Fuel", "packager", [["fuel", 40], ["emptyCanister", 40]], [["packagedFuel", 40]]),
  alt("altDilutedPackagedFuel", "Diluted Packaged Fuel", "refinery", [["heavyOilResidue", 30], ["packagedWater", 60]], [["packagedFuel", 60]]),
  base("unpackageFuel", "Unpackage Fuel", "packager", [["packagedFuel", 60]], [["fuel", 60], ["emptyCanister", 60]]),
  recipe("packagedHeavyOilResidue", "Packaged Heavy Oil Residue", "packager", [["heavyOilResidue", 30], ["emptyCanister", 30]], [["packagedHeavyOilResidue", 30]]),
  base("unpackageHeavyOilResidue", "Unpackage Heavy Oil Residue", "packager", [["packagedHeavyOilResidue", 20]], [["heavyOilResidue", 20], ["emptyCanister", 20]]),
  recipe("packagedTurbofuel", "Packaged Turbofuel", "packager", [["turbofuel", 20], ["emptyCanister", 20]], [["packagedTurbofuel", 20]]),
  base("unpackageTurbofuel", "Unpackage Turbofuel", "packager", [["packagedTurbofuel", 20]], [["turbofuel", 20], ["emptyCanister", 20]]),
  recipe("packagedRocketFuel", "Packaged Rocket Fuel", "packager", [["rocketFuel", 120], ["emptyFluidTank", 60]], [["packagedRocketFuel", 60]]),
  base("unpackageRocketFuel", "Unpackage Rocket Fuel", "packager", [["packagedRocketFuel", 60]], [["rocketFuel", 120], ["emptyFluidTank", 60]]),
  recipe("packagedIonizedFuel", "Packaged Ionized Fuel", "packager", [["ionizedFuel", 80], ["emptyFluidTank", 40]], [["packagedIonizedFuel", 40]]),
  base("unpackageIonizedFuel", "Unpackage Ionized Fuel", "packager", [["packagedIonizedFuel", 40]], [["ionizedFuel", 80], ["emptyFluidTank", 40]]),
  recipe("packagedAluminaSolution", "Packaged Alumina Solution", "packager", [["aluminaSolution", 120], ["emptyCanister", 120]], [["packagedAluminaSolution", 120]]),
  base("unpackageAluminaSolution", "Unpackage Alumina Solution", "packager", [["packagedAluminaSolution", 120]], [["aluminaSolution", 120], ["emptyCanister", 120]]),
  recipe("packagedSulfuricAcid", "Packaged Sulfuric Acid", "packager", [["sulfuricAcid", 40], ["emptyCanister", 40]], [["packagedSulfuricAcid", 40]]),
  base("unpackageSulfuricAcid", "Unpackage Sulfuric Acid", "packager", [["packagedSulfuricAcid", 60]], [["sulfuricAcid", 60], ["emptyCanister", 60]]),
  recipe("packagedNitrogenGas", "Packaged Nitrogen Gas", "packager", [["nitrogenGas", 240], ["emptyFluidTank", 60]], [["packagedNitrogenGas", 60]]),
  recipe("packagedNitricAcid", "Packaged Nitric Acid", "packager", [["nitricAcid", 30], ["emptyFluidTank", 30]], [["packagedNitricAcid", 30]]),
  base("unpackageNitricAcid", "Unpackage Nitric Acid", "packager", [["packagedNitricAcid", 20]], [["nitricAcid", 20], ["emptyFluidTank", 20]]),

  // Aluminum
  recipe("aluminaSolution", "Alumina Solution", "refinery", [["bauxite", 120], ["water", 180]], [["aluminaSolution", 120], ["silica", 50]]),
  alt("altSloppyAlumina", "Sloppy Alumina", "refinery", [["bauxite", 200], ["water", 200]], [["aluminaSolution", 240]]),
  recipe("aluminumScrap", "Aluminum Scrap", "refinery", [["aluminaSolution", 240], ["coal", 120]], [["aluminumScrap", 360], ["water", 120]]),
  alt("altElectrodeAluminumScrap", "Electrode Aluminum Scrap", "refinery", [["aluminaSolution", 180], ["petroleumCoke", 60]], [["aluminumScrap", 300], ["water", 105]]),
  alt("altInstantScrap", "Instant Scrap", "blender", [["bauxite", 150], ["coal", 100], ["sulfuricAcid", 50], ["water", 60]], [["aluminumScrap", 300], ["water", 50]]),
  recipe("aluminumIngot", "Aluminum Ingot", "foundry", [["aluminumScrap", 90], ["silica", 75]], [["aluminumIngot", 60]]),
  alt("altPureAluminumIngot", "Pure Aluminum Ingot", "smelter", [["aluminumScrap", 60]], [["aluminumIngot", 30]]),
  recipe("alcladAluminumSheet", "Alclad Aluminum Sheet", "assembler", [["aluminumIngot", 30], ["copperIngot", 10]], [["alcladAluminumSheet", 30]]),
  recipe("aluminumCasing", "Aluminum Casing", "constructor", [["aluminumIngot", 90]], [["aluminumCasing", 60]]),
  alt("altAlcladCasing", "Alclad Casing", "assembler", [["aluminumIngot", 150], ["copperIngot", 75]], [["aluminumCasing", 112.5]]),
  recipe("battery", "Battery", "blender", [["sulfuricAcid", 50], ["aluminaSolution", 40], ["aluminumCasing", 20]], [["battery", 20], ["water", 30]]),
  alt("altClassicBattery", "Classic Battery", "manufacturer", [["sulfur", 45], ["alcladAluminumSheet", 52.5], ["plastic", 60], ["wire", 90]], [["battery", 30]]),
  recipe("heatSink", "Heat Sink", "assembler", [["alcladAluminumSheet", 37.5], ["copperSheet", 22.5]], [["heatSink", 7.5]]),
  alt("altHeatExchanger", "Heat Exchanger", "assembler", [["aluminumCasing", 30], ["rubber", 30]], [["heatSink", 10]]),
  recipe("coolingSystem", "Cooling System", "blender", [["heatSink", 12], ["rubber", 12], ["water", 30], ["nitrogenGas", 150]], [["coolingSystem", 6]]),
  alt("altCoolingDevice", "Cooling Device", "blender", [["heatSink", 10], ["motor", 2.5], ["nitrogenGas", 60]], [["coolingSystem", 5]]),
  recipe("radioControlUnit", "Radio Control Unit", "manufacturer", [["aluminumCasing", 40], ["crystalOscillator", 1.25], ["computer", 2.5]], [["radioControlUnit", 2.5]]),
  alt("altRadioConnectionUnit", "Radio Connection Unit", "manufacturer", [["heatSink", 15], ["highSpeedConnector", 7.5], ["quartzCrystal", 45]], [["radioControlUnit", 3.75]]),
  alt("altRadioControlSystem", "Radio Control System", "manufacturer", [["crystalOscillator", 1.5], ["circuitBoard", 15], ["aluminumCasing", 90], ["rubber", 45]], [["radioControlUnit", 4.5]]),

  // Late-game parts
  recipe("fusedModularFrame", "Fused Modular Frame", "blender", [["heavyModularFrame", 1.5], ["aluminumCasing", 75], ["nitrogenGas", 37.5]], [["fusedModularFrame", 1.5]]),
  alt("altHeatFusedFrame", "Heat-Fused Frame", "blender", [["heavyModularFrame", 3], ["aluminumIngot", 150], ["nitricAcid", 24], ["fuel", 30]], [["fusedModularFrame", 3]]),
  recipe("electromagneticControlRod", "Electromagnetic Control Rod", "assembler", [["stator", 6], ["aiLimiter", 4]], [["electromagneticControlRod", 4]]),
  alt("altElectromagneticConnectionRod", "Electromagnetic Connection Rod", "assembler", [["stator", 8], ["highSpeedConnector", 4]], [["electromagneticControlRod", 8]]),
  recipe("turboMotor", "Turbo Motor", "manufacturer", [["coolingSystem", 7.5], ["radioControlUnit", 3.75], ["motor", 7.5], ["rubber", 45]], [["turboMotor", 1.875]]),
  alt("altTurboElectricMotor", "Turbo Electric Motor", "manufacturer", [["motor", 6.5625], ["radioControlUnit", 8.4375], ["electromagneticControlRod", 4.6875], ["rotor", 6.5625]], [["turboMotor", 2.8125]]),
  alt("altTurboPressureMotor", "Turbo Pressure Motor", "manufacturer", [["motor", 7.5], ["pressureConversionCube", 1.875], ["packagedNitrogenGas", 45], ["stator", 15]], [["turboMotor", 3.75]]),
  recipe("pressureConversionCube", "Pressure Conversion Cube", "assembler", [["fusedModularFrame", 1], ["radioControlUnit", 2]], [["pressureConversionCube", 1]]),
  recipe("magneticFieldGenerator", "Magnetic Field Generator", "assembler", [["versatileFramework", 2.5], ["electromagneticControlRod", 1]], [["magneticFieldGenerator", 1]]),
  recipe("thermalPropulsionRocket", "Thermal Propulsion Rocket", "manufacturer", [["modularEngine", 2.5], ["turboMotor", 1], ["coolingSystem", 3], ["fusedModularFrame", 1]], [["thermalPropulsionRocket", 1]]),
  recipe("assemblyDirectorSystem", "Assembly Director System", "assembler", [["adaptiveControlUnit", 1.5], ["supercomputer", 0.75]], [["assemblyDirectorSystem", 0.75]]),
  alt("altElectricMotor", "Electric Motor", "assembler", [["electromagneticControlRod", 3.75], ["rotor", 7.5]], [["motor", 7.5]]),
  alt("altSuperStateComputer", "Super-State Computer", "manufacturer", [["computer", 7.2], ["electromagneticControlRod", 2.4], ["battery", 24], ["wire", 60]], [["supercomputer", 2.4]]),
  alt("altOcSupercomputer", "OC Supercomputer", "assembler", [["radioControlUnit", 6], ["coolingSystem", 6]], [["supercomputer", 3]]),

  // Nuclear
  recipe("encasedUraniumCell", "Encased Uranium Cell", "blender", [["uranium", 50], ["concrete", 15], ["sulfuricAcid", 40]], [["encasedUraniumCell", 25], ["sulfuricAcid", 10]]),
  alt("altInfusedUraniumCell", "Infused Uranium Cell", "manufacturer", [["uranium", 25], ["silica", 15], ["sulfur", 25], ["quickwire", 75]], [["encasedUraniumCell", 20]]),
  recipe("uraniumFuelRod", "Uranium Fuel Rod", "manufacturer", [["encasedUraniumCell", 20], ["encasedIndustrialBeam", 1.2], ["electromagneticControlRod", 2]], [["uraniumFuelRod", 0.4]]),
  alt("altUraniumFuelUnit", "Uranium Fuel Unit", "manufacturer", [["encasedUraniumCell", 20], ["electromagneticControlRod", 2], ["crystalOscillator", 0.6], ["rotor", 2]], [["uraniumFuelRod", 0.6]]),
  recipe("nonFissileUranium", "Non-Fissile Uranium", "blender", [["uraniumWaste", 37.5], ["silica", 25], ["nitricAcid", 15], ["sulfuricAcid", 15]], [["nonFissileUranium", 50]]),
  alt("altFertileUranium", "Fertile Uranium", "blender", [["uranium", 25], ["uraniumWaste", 25], ["nitricAcid", 15], ["sulfuricAcid", 25]], [["nonFissileUranium", 100]]),
  recipe("plutoniumPellet", "Plutonium Pellet", "particleAccelerator", [["nonFissileUranium", 100], ["uraniumWaste", 25]], [["plutoniumPellet", 30]]),
  recipe("encasedPlutoniumCell", "Encased Plutonium Cell", "assembler", [["plutoniumPellet", 10], ["concrete", 20]], [["encasedPlutoniumCell", 5]]),
  alt("altInstantPlutoniumCell", "Instant Plutonium Cell", "particleAccelerator", [["nonFissileUranium", 75], ["aluminumCasing", 10]], [["encasedPlutoniumCell", 10]]),
  recipe("plutoniumFuelRod", "Plutonium Fuel Rod", "manufacturer", [["encasedPlutoniumCell", 7.5], ["steelBeam", 4.5], ["electromagneticControlRod", 1.5], ["heatSink", 2.5]], [["plutoniumFuelRod", 0.25]]),
  alt("altPlutoniumFuelUnit", "Plutonium Fuel Unit", "assembler", [["encasedPlutoniumCell", 10], ["pressureConversionCube", 0.5]], [["plutoniumFuelRod", 0.5]]),
  recipe("copperPowder", "Copper Powder", "constructor", [["copperIngot", 300]], [["copperPowder", 50]]),
  recipe("nuclearPasta", "Nuclear Pasta", "particleAccelerator", [["copperPowder", 100], ["pressureConversionCube", 0.5]], [["nuclearPasta", 0.5]]),

  // SAM, Ficsite and quantum tech
  recipe("reanimatedSam", "Reanimated SAM", "constructor", [["sam", 120]], [["reanimatedSam", 30]]),
  recipe("ficsiteIngot", "Ficsite Ingot (Iron)", "converter", [["reanimatedSam", 40], ["ironIngot", 240]], [["ficsiteIngot", 10]]),
  base("ficsiteIngotAluminum", "Ficsite Ingot (Aluminum)", "converter", [["reanimatedSam", 60], ["aluminumIngot", 120]], [["ficsiteIngot", 30]]),
  base("ficsiteIngotCaterium", "Ficsite Ingot (Caterium)", "converter", [["reanimatedSam", 45], ["cateriumIngot", 60]], [["ficsiteIngot", 15]]),
  recipe("ficsiteTrigon", "Ficsite Trigon", "constructor", [["ficsiteIngot", 10]], [["ficsiteTrigon", 30]]),
  recipe("diamonds", "Diamonds", "particleAccelerator", [["coal", 600]], [["diamonds", 30]]),
  alt("altCloudyDiamonds", "Cloudy Diamonds", "particleAccelerator", [["coal", 240], ["limestone", 480]], [["diamonds", 20]]),
  alt("altOilBasedDiamonds", "Oil-Based Diamonds", "particleAccelerator", [["crudeOil", 200]], [["diamonds", 40]]),
  alt("altPetroleumDiamonds", "Petroleum Diamonds", "particleAccelerator", [["petroleumCoke", 720]], [["diamonds", 30]]),
  alt("altPinkDiamonds", "Pink Diamonds", "converter", [["coal", 120], ["quartzCrystal", 45]], [["diamonds", 15]]),
  alt("altTurboDiamonds", "Turbo Diamonds", "particleAccelerator", [["coal", 600], ["packagedTurbofuel", 40]], [["diamonds", 60]]),
  recipe("timeCrystal", "Time Crystal", "converter", [["diamonds", 12]], [["timeCrystal", 6]]),
  recipe("darkMatterResidue", "Dark Matter Residue", "converter", [["reanimatedSam", 50]], [["darkMatterResidue", 100]]),
  recipe("darkMatterCrystal", "Dark Matter Crystal", "particleAccelerator", [["diamonds", 30], ["darkMatterResidue", 150]], [["darkMatterCrystal", 30]]),
  alt("altDarkMatterCrystallization", "Dark Matter Crystallization", "particleAccelerator", [["darkMatterResidue", 200]], [["darkMatterCrystal", 20]]),
  alt("altDarkMatterTrap", "Dark Matter Trap", "particleAccelerator", [["timeCrystal", 30], ["darkMatterResidue", 150]], [["darkMatterCrystal", 60]]),
  recipe("excitedPhotonicMatter", "Excited Photonic Matter", "converter", [], [["excitedPhotonicMatter", 200]]),
  recipe("samFluctuator", "SAM Fluctuator", "manufacturer", [["reanimatedSam", 60], ["wire", 50], ["steelPipe", 30]], [["samFluctuator", 10]]),
  recipe("singularityCell", "Singularity Cell", "manufacturer", [["nuclearPasta", 1], ["darkMatterCrystal", 20], ["ironPlate", 100], ["concrete", 200]], [["singularityCell", 10]]),
  recipe("superpositionOscillator", "Superposition Oscillator", "quantumEncoder", [["darkMatterCrystal", 30], ["crystalOscillator", 5], ["alcladAluminumSheet", 45], ["excitedPhotonicMatter", 125]], [["superpositionOscillator", 5], ["darkMatterResidue", 125]]),
  recipe("neuralQuantumProcessor", "Neural-Quantum Processor", "quantumEncoder", [["timeCrystal", 15], ["supercomputer", 3], ["ficsiteTrigon", 45], ["excitedPhotonicMatter", 75]], [["neuralQuantumProcessor", 3], ["darkMatterResidue", 75]]),
  recipe("aiExpansionServer", "AI Expansion Server", "quantumEncoder", [["magneticFieldGenerator", 4], ["neuralQuantumProcessor", 4], ["superpositionOscillator", 4], ["excitedPhotonicMatter", 100]], [["aiExpansionServer", 4], ["darkMatterResidue", 100]]),
  recipe("alienPowerMatrix", "Alien Power Matrix", "quantumEncoder", [["samFluctuator", 12.5], ["powerShard", 7.5], ["superpositionOscillator", 7.5], ["excitedPhotonicMatter", 60]], [["alienPowerMatrix", 2.5], ["darkMatterResidue", 60]]),
  recipe("biochemicalSculptor", "Biochemical Sculptor", "blender", [["assemblyDirectorSystem", 0.5], ["ficsiteTrigon", 40], ["water", 10]], [["biochemicalSculptor", 2]]),
  recipe("ballisticWarpDrive", "Ballistic Warp Drive", "manufacturer", [["thermalPropulsionRocket", 1], ["singularityCell", 5], ["superpositionOscillator", 2], ["darkMatterCrystal", 40]], [["ballisticWarpDrive", 1]]),
  recipe("ficsonium", "Ficsonium", "particleAccelerator", [["plutoniumWaste", 10], ["singularityCell", 10], ["darkMatterResidue", 200]], [["ficsonium", 10]]),
  recipe("ficsoniumFuelRod", "Ficsonium Fuel Rod", "quantumEncoder", [["ficsonium", 5], ["electromagneticControlRod", 5], ["ficsiteTrigon", 100], ["excitedPhotonicMatter", 50]], [["ficsoniumFuelRod", 2.5], ["darkMatterResidue", 50]]),
];

// Particle Accelerator power varies by recipe (wiki averages); others use
// their building's power.
const RECIPE_POWER = dict({
  nuclearPasta: 1000,
  darkMatterCrystal: 1000,
  altDarkMatterCrystallization: 1000,
  altDarkMatterTrap: 1000,
});
recipeList.forEach((r) => {
  if (RECIPE_POWER[r.id]) r.powerMw = RECIPE_POWER[r.id];
});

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
