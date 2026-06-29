import { buildings, recipes } from "../data/sampleData";

const RAW_ITEMS = new Set(["ironOre"]);

export function calculateProductionPlan(targetItemId, targetRate) {
  const nodes = [];
  const rawInputs = [];

  function addRequirement(itemId, requiredRate, parentNodeId = null) {
    if (RAW_ITEMS.has(itemId)) {
      rawInputs.push({
        itemId,
        rate: requiredRate,
        consumerNodeId: parentNodeId,
      });
      return;
    }

    const recipe = recipes[itemId];

    if (!recipe) {
      console.warn(`No recipe found for item: ${itemId}`);
      return;
    }

    const output = recipe.outputs.find((entry) => entry.itemId === itemId);

    if (!output) {
      console.warn(`Recipe ${recipe.id} does not output ${itemId}`);
      return;
    }

    const machineCount = requiredRate / output.rate;
    const building = buildings[recipe.buildingId];

    const nodeId = `${recipe.id}-${nodes.length}`;

    const node = {
      id: nodeId,
      parentNodeId,
      viaItemId: itemId,
      recipeId: recipe.id,
      recipeName: recipe.name,
      buildingId: recipe.buildingId,
      buildingName: building.name,
      machineCount,
      requiredRate,
      inputs: recipe.inputs.map((input) => ({
        itemId: input.itemId,
        rate: input.rate * machineCount,
      })),
      outputs: recipe.outputs.map((output) => ({
        itemId: output.itemId,
        rate: output.rate * machineCount,
      })),
      powerMw: building.powerMw * machineCount,
    };

    nodes.push(node);

    recipe.inputs.forEach((input) => {
      addRequirement(input.itemId, input.rate * machineCount, nodeId);
    });
  }

  addRequirement(targetItemId, Number(targetRate));

  const combinedRawInputs = Object.values(
    rawInputs.reduce((acc, input) => {
      const key = `${input.itemId}-${input.consumerNodeId}`;

      if (!acc[key]) {
        acc[key] = {
          itemId: input.itemId,
          rate: 0,
          consumerNodeId: input.consumerNodeId,
        };
      }

      acc[key].rate += input.rate;
      return acc;
    }, {})
  );

  const totalPowerMw = nodes.reduce((sum, node) => sum + node.powerMw, 0);

  return {
    targetItemId,
    targetRate: Number(targetRate),
    nodes,
    rawInputs: combinedRawInputs,
    totalPowerMw,
  };
}