import { buildings, dict, extractors } from "../data/gameData";

export const FOUNDATION = 8; // meters

export const categories = dict({
  production: { name: "Production", color: "#f59e0b" },
  extraction: { name: "Extraction", color: "#facc15" },
  logistics: { name: "Logistics", color: "#38bdf8" },
  power: { name: "Power", color: "#a78bfa" },
  storage: { name: "Storage", color: "#94a3b8" },
  structure: { name: "Structure", color: "#52525b" },
});

// Connection points. At rotation 0, inputs are usually on the top edge and
// outputs on the bottom edge; ports on the same side are spaced evenly.
//   side: "top" | "bottom" | "left" | "right", dir: "in" | "out",
//   kind: "belt" | "pipe"
const port = (side, dir, kind = "belt", count = 1) =>
  Array.from({ length: count }, () => ({ side, dir, kind }));
const inOut = (inputs, outputs = 1) => [...port("top", "in", "belt", inputs), ...port("bottom", "out", "belt", outputs)];

const fromGame = (id, ports) => ({
  name: buildings[id].name,
  size: buildings[id].size,
  powerMw: buildings[id].powerMw,
  category: "production",
  ports,
});

// Footprints are [width, length] in meters at rotation 0.
export const layoutBuildings = dict({
  smelter: fromGame("smelter", inOut(1)),
  constructor: fromGame("constructor", inOut(1)),
  assembler: fromGame("assembler", inOut(2)),
  foundry: fromGame("foundry", inOut(2)),
  manufacturer: fromGame("manufacturer", inOut(4)),
  refinery: fromGame("refinery", [
    ...port("top", "in"),
    ...port("top", "in", "pipe"),
    ...port("bottom", "out"),
    ...port("bottom", "out", "pipe"),
  ]),
  blender: fromGame("blender", [
    ...port("top", "in", "belt", 2),
    ...port("top", "in", "pipe", 2),
    ...port("bottom", "out"),
    ...port("bottom", "out", "pipe"),
  ]),
  packager: fromGame("packager", [
    ...port("top", "in"),
    ...port("top", "in", "pipe"),
    ...port("bottom", "out"),
    ...port("bottom", "out", "pipe"),
  ]),
  particleAccelerator: fromGame("particleAccelerator", [
    ...port("top", "in", "belt", 2),
    ...port("top", "in", "pipe"),
    ...port("bottom", "out"),
  ]),
  converter: fromGame("converter", [...port("top", "in", "belt", 2), ...port("bottom", "out"), ...port("bottom", "out", "pipe")]),
  quantumEncoder: fromGame("quantumEncoder", [
    ...port("top", "in", "belt", 3),
    ...port("top", "in", "pipe"),
    ...port("bottom", "out"),
    ...port("bottom", "out", "pipe"),
  ]),
  miner: { name: "Miner", size: [6, 14], powerMw: 5, category: "extraction", ports: port("bottom", "out") },
  wellExtractor: {
    name: "Resource Well Extractor",
    size: extractors.wellExtractor.size,
    powerMw: 0,
    category: "extraction",
    ports: port("bottom", "out", "pipe"),
  },
  waterExtractor: {
    name: "Water Extractor",
    size: extractors.waterExtractor.size,
    powerMw: 20,
    category: "extraction",
    ports: port("bottom", "out", "pipe"),
  },
  oilExtractor: {
    name: "Oil Extractor",
    size: extractors.oilExtractor.size,
    powerMw: 40,
    category: "extraction",
    ports: port("bottom", "out", "pipe"),
  },
  splitter: {
    name: "Splitter",
    size: [4, 4],
    powerMw: 0,
    category: "logistics",
    ports: [...port("top", "in"), ...port("left", "out"), ...port("right", "out"), ...port("bottom", "out")],
  },
  merger: {
    name: "Merger",
    size: [4, 4],
    powerMw: 0,
    category: "logistics",
    ports: [...port("top", "in"), ...port("left", "in"), ...port("right", "in"), ...port("bottom", "out")],
  },
  storageContainer: { name: "Storage Container", size: [5, 11], powerMw: 0, category: "storage", ports: inOut(1) },
  industrialStorage: { name: "Industrial Storage", size: [5, 11], powerMw: 0, category: "storage", ports: inOut(2, 2) },
  awesomeSink: { name: "AWESOME Sink", size: [16, 13], powerMw: 30, category: "storage", ports: port("top", "in") },
  coalGenerator: {
    name: "Coal Generator",
    size: [10, 26],
    powerMw: -75,
    category: "power",
    ports: [...port("top", "in"), ...port("top", "in", "pipe")],
  },
  fuelGenerator: {
    name: "Fuel Generator",
    size: buildings.fuelGenerator.size,
    powerMw: -250,
    category: "power",
    ports: port("top", "in", "pipe"),
  },
  nuclearPlant: {
    name: "Nuclear Power Plant",
    size: buildings.nuclearPlant.size,
    powerMw: -2500,
    category: "power",
    ports: [...port("top", "in"), ...port("top", "in", "pipe"), ...port("bottom", "out")],
  },
  geothermalGenerator: {
    name: "Geothermal Generator",
    size: buildings.geothermalGenerator.size,
    powerMw: -200,
    category: "power",
    ports: [],
  },
  biomassBurner: { name: "Biomass Burner", size: [8, 8], powerMw: -30, category: "power", ports: port("top", "in") },
  powerPole: { name: "Power Pole", size: [1, 1], powerMw: 0, category: "power", ports: [] },
  foundation: { name: "Foundation", size: [8, 8], powerMw: 0, category: "structure", ports: [] },
});

export const MAX_FLOOR = 9;

export const beltTiers = [
  { tier: 1, name: "Mk.1", rate: 60, color: "#9ca3af" },
  { tier: 2, name: "Mk.2", rate: 120, color: "#a3e635" },
  { tier: 3, name: "Mk.3", rate: 270, color: "#38bdf8" },
  { tier: 4, name: "Mk.4", rate: 480, color: "#f472b6" },
  { tier: 5, name: "Mk.5", rate: 780, color: "#fb923c" },
  { tier: 6, name: "Mk.6", rate: 1200, color: "#e879f9" },
];

export const pipeTiers = [
  { tier: 1, name: "Mk.1", rate: 300, color: "#2dd4bf" },
  { tier: 2, name: "Mk.2", rate: 600, color: "#60a5fa" },
];

export const SNAP_OPTIONS = [
  { value: 1, label: "1 m" },
  { value: 2, label: "2 m" },
  { value: 4, label: "½ foundation" },
  { value: 8, label: "Foundation" },
];
