export const items = {
  ironOre: {
    id: "ironOre",
    name: "Iron Ore",
  },
  ironIngot: {
    id: "ironIngot",
    name: "Iron Ingot",
  },
  ironPlate: {
    id: "ironPlate",
    name: "Iron Plate",
  },
  ironRod: {
    id: "ironRod",
    name: "Iron Rod",
  },
  screw: {
    id: "screw",
    name: "Screw",
  },
  reinforcedIronPlate: {
    id: "reinforcedIronPlate",
    name: "Reinforced Iron Plate",
  },
};

export const buildings = {
  smelter: {
    id: "smelter",
    name: "Smelter",
    powerMw: 4,
  },
  constructor: {
    id: "constructor",
    name: "Constructor",
    powerMw: 4,
  },
  assembler: {
    id: "assembler",
    name: "Assembler",
    powerMw: 15,
  },
};

export const recipes = {
  ironIngot: {
    id: "ironIngot",
    name: "Iron Ingot",
    buildingId: "smelter",
    outputs: [{ itemId: "ironIngot", rate: 30 }],
    inputs: [{ itemId: "ironOre", rate: 30 }],
  },
  ironPlate: {
    id: "ironPlate",
    name: "Iron Plate",
    buildingId: "constructor",
    outputs: [{ itemId: "ironPlate", rate: 20 }],
    inputs: [{ itemId: "ironIngot", rate: 30 }],
  },
  ironRod: {
    id: "ironRod",
    name: "Iron Rod",
    buildingId: "constructor",
    outputs: [{ itemId: "ironRod", rate: 15 }],
    inputs: [{ itemId: "ironIngot", rate: 15 }],
  },
  screw: {
    id: "screw",
    name: "Screw",
    buildingId: "constructor",
    outputs: [{ itemId: "screw", rate: 40 }],
    inputs: [{ itemId: "ironRod", rate: 10 }],
  },
  reinforcedIronPlate: {
    id: "reinforcedIronPlate",
    name: "Reinforced Iron Plate",
    buildingId: "assembler",
    outputs: [{ itemId: "reinforcedIronPlate", rate: 5 }],
    inputs: [
      { itemId: "ironPlate", rate: 30 },
      { itemId: "screw", rate: 60 },
    ],
  },
};