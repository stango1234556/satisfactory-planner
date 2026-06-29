// src/components/ProductionGraph.jsx

import { useEffect, useMemo } from "react";
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { items } from "../data/sampleData";

function formatNumber(value) {
  return Number(value.toFixed(2));
}

function getChainDepth(nodeId, plan) {
  const node = plan.nodes.find((entry) => entry.id === nodeId);
  if (!node) return 0;

  let maxChildDepth = 0;

  const children = plan.nodes.filter((entry) => entry.parentNodeId === nodeId);

  children.forEach((child) => {
    maxChildDepth = Math.max(maxChildDepth, getChainDepth(child.id, plan) + 1);
  });

  return maxChildDepth;
}

function buildLayout(plan) {
  const depthMap = {};

  plan.nodes.forEach((node) => {
    depthMap[node.id] = getChainDepth(node.id, plan);
  });

  const grouped = {};

  plan.nodes.forEach((node) => {
    const depth = depthMap[node.id];

    if (!grouped[depth]) grouped[depth] = [];
    grouped[depth].push(node);
  });

  const positionedNodes = [];

  const sortedDepths = Object.keys(grouped)
    .map(Number)
    .sort((a, b) => a - b);

  sortedDepths.forEach((depth) => {
    const nodesAtDepth = grouped[depth];

    nodesAtDepth.forEach((node, index) => {
      const centerOffset = ((nodesAtDepth.length - 1) * 280) / 2;

      positionedNodes.push({
        ...node,
        position: {
          x: 420 + depth * 420,
          y: 360 + index * 280 - centerOffset,
        },
      });
    });
  });

  return positionedNodes;
}

function MachineNode({ data }) {
  return (
    <div className="machine-graph-node">
      <Handle type="target" position={Position.Left} className="rf-handle" />

      <div className="machine-circle">
        <div className="machine-icon">{data.icon || "🏭"}</div>
      </div>

      <div className="machine-text">
        <strong>
          x{formatNumber(data.machineCount)} {data.buildingName}
        </strong>
        <div>({data.recipeName})</div>
      </div>

      <Handle type="source" position={Position.Right} className="rf-handle" />
    </div>
  );
}

function SourceNode({ data }) {
  return (
    <div className="source-graph-node">
      <Handle type="source" position={Position.Right} className="rf-handle" />

      <div className="machine-circle source-circle">
        <div className="machine-icon">{data.icon || "⛏️"}</div>
      </div>

      <div className="machine-text">
        <strong>
          x{formatNumber(data.machineCount || 1)} {data.label}
        </strong>
        <div>({data.itemName})</div>
      </div>
    </div>
  );
}

function OutputNode({ data }) {
  return (
    <div className="output-graph-node">
      <Handle type="target" position={Position.Left} className="rf-handle" />

      <div className="output-icon">{data.icon || "📦"}</div>

      <div className="machine-text">
        <strong>
          {formatNumber(data.rate)} {data.itemName}
        </strong>
      </div>
    </div>
  );
}

const nodeTypes = {
  machine: MachineNode,
  source: SourceNode,
  output: OutputNode,
};

function buildGraphElements(plan) {
  const laidOutMachines = buildLayout(plan);

  const flowNodes = laidOutMachines.map((node) => ({
    id: node.id,
    type: "machine",
    position: node.position,
    data: {
      ...node,
      icon: "🏭",
    },
  }));

  const sourceNodes = plan.rawInputs.map((input, index) => ({
    id: `source-${index}`,
    type: "source",
    position: {
      x: 40,
      y: 320 + index * 300,
    },
    data: {
      label: "Miner Mk.3",
      itemName: items[input.itemId]?.name || input.itemId,
      machineCount: input.rate / 240,
      icon: "⛏️",
    },
  }));

  const outputNodeId = `output-${plan.targetItemId}`;

  const outputNode = {
    id: outputNodeId,
    type: "output",
    position: {
      x: Math.max(...laidOutMachines.map((node) => node.position.x), 0) + 520,
      y: 360,
    },
    data: {
      itemName: items[plan.targetItemId]?.name || plan.targetItemId,
      rate: plan.targetRate,
      icon: "📦",
    },
  };

  const machineEdges = plan.nodes
    .filter((node) => node.parentNodeId)
    .map((node) => ({
      id: `edge-${node.id}-${node.parentNodeId}`,
      source: node.id,
      target: node.parentNodeId,
      label: `${items[node.viaItemId]?.name || node.viaItemId} (${formatNumber(
        node.requiredRate
      )} units/min)`,
      type: "smoothstep",
      animated: false,
      style: {
        stroke: "#4da3ff",
        strokeWidth: 3,
      },
      labelStyle: {
        fill: "#f4f4f5",
        fontSize: 11,
      },
      labelBgStyle: {
        fill: "transparent",
      },
    }));

  const rawEdges = plan.rawInputs.map((input, index) => ({
    id: `raw-edge-${index}`,
    source: `source-${index}`,
    target: input.consumerNodeId,
    label: `${items[input.itemId]?.name || input.itemId} (${formatNumber(
      input.rate
    )} units/min)`,
    type: "smoothstep",
    animated: false,
    style: {
      stroke: "#9ca3af",
      strokeWidth: 3,
    },
    labelStyle: {
      fill: "#f4f4f5",
      fontSize: 11,
    },
    labelBgStyle: {
      fill: "transparent",
    },
  }));

  const finalMachine = plan.nodes.find((node) => node.parentNodeId === null);

  const outputEdge = finalMachine
    ? [
        {
          id: `final-output-${finalMachine.id}`,
          source: finalMachine.id,
          target: outputNodeId,
          label: `${items[plan.targetItemId]?.name || plan.targetItemId} (${formatNumber(
            plan.targetRate
          )} units/min)`,
          type: "smoothstep",
          animated: false,
          style: {
            stroke: "#4da3ff",
            strokeWidth: 3,
          },
          labelStyle: {
            fill: "#f4f4f5",
            fontSize: 11,
          },
          labelBgStyle: {
            fill: "transparent",
          },
        },
      ]
    : [];

  return {
    nodes: [...sourceNodes, ...flowNodes, outputNode],
    edges: [...rawEdges, ...machineEdges, ...outputEdge],
  };
}

export default function ProductionGraph({ plan }) {
  const graphElements = useMemo(() => buildGraphElements(plan), [plan]);

  const [nodes, setNodes, onNodesChange] = useNodesState(graphElements.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphElements.edges);

  useEffect(() => {
    setNodes(graphElements.nodes);
    setEdges(graphElements.edges);
  }, [graphElements, setNodes, setEdges]);

  return (
    <section className="panel graph-panel">
      <h2>Production Graph</h2>

      <div className="production-graph">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.35 }}
          minZoom={0.05}
          maxZoom={2}
          zoomOnScroll={true}
          zoomOnPinch={true}
          panOnDrag={true}
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
        >
          <Background color="#2a2d35" gap={24} />
          <Controls />
        </ReactFlow>
      </div>
    </section>
  );
}