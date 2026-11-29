import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getBezierPath,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { items } from "../data/gameData";
import { formatItemRate, formatNumber, formatPercent } from "../utils/format";
import Icon from "./Icon";

// Card geometry (must match .flow-card in styles.css).
const NODE_WIDTH = 240;
const NODE_HEIGHT = 78;
const COLUMN_GAP = 120;
const ROW_GAP = 26;
const COLUMN_WIDTH = NODE_WIDTH + COLUMN_GAP;
const ROW_HEIGHT = NODE_HEIGHT + ROW_GAP;

const BUILDING_COLORS = {
  smelter: "#f97316",
  foundry: "#ef4444",
  constructor: "#22c55e",
  assembler: "#3b82f6",
  manufacturer: "#a855f7",
  refinery: "#14b8a6",
  blender: "#06b6d4",
  packager: "#64748b",
  particleAccelerator: "#e11d48",
  converter: "#d946ef",
  quantumEncoder: "#8b5cf6",
  coalGenerator: "#4ade80",
  fuelGenerator: "#4ade80",
  nuclearPlant: "#4ade80",
  geothermalGenerator: "#4ade80",
  extractor: "#eab308",
};
const OVERLOAD_COLOR = "#ef4444";
const EDGE_COLORS = ["#60a5fa", "#f472b6", "#34d399", "#fbbf24", "#a78bfa", "#fb923c", "#22d3ee", "#f87171", "#a3e635"];

const itemName = (itemId) => items[itemId]?.name || itemId;

function edgeColor(itemId) {
  let hash = 0;
  for (const char of itemId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return EDGE_COLORS[hash % EDGE_COLORS.length];
}

const isFullClock = (clock) => Math.abs(clock - 1) < 1e-6;

function CardHeader({ data, name }) {
  return (
    <div className="flow-card-head">
      {data.built > 0 && <span className="flow-count">{data.built}×</span>}
      <span className="flow-building">{name}</span>
      {data.amplified && (
        <span className="flow-sloop" title="Somersloops fitted: 2× output">
          2×
        </span>
      )}
      {data.built > 0 && !isFullClock(data.clock) && (
        <span className="flow-clock">{formatPercent(data.clock)}</span>
      )}
    </div>
  );
}

const outputText = (outputs) =>
  outputs.map((output) => formatItemRate(output.rate, output.itemId)).join(" + ");

function MachineNode({ data }) {
  const title = `${data.recipeName}\nMakes: ${data.outputs
    .map((output) => `${formatItemRate(output.rate, output.itemId)} ${itemName(output.itemId)}`)
    .join(", ")}`;
  return (
    <div className="flow-card" style={{ "--node-color": data.color }} title={title}>
      <Handle type="target" position={Position.Left} className="rf-handle" />
      <Icon id={data.itemId} size={34} className="flow-icon" />
      <div className="flow-body">
        <CardHeader data={data} name={data.buildingName} />
        <div className="flow-card-item">
          <span className="flow-item-name">{data.recipeName}</span>
          {data.alt && <span className="alt-badge">ALT</span>}
        </div>
        <div className={data.generator ? "flow-card-rate power-ok" : "flow-card-rate"}>
          {data.generator ? `+${formatNumber(data.generatedMw)} MW` : outputText(data.outputs)}
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="rf-handle" />
    </div>
  );
}

function SourceNode({ data }) {
  return (
    <div className="flow-card flow-card-source" style={{ "--node-color": data.color }}>
      <Icon id={data.itemId} size={34} className="flow-icon" />
      <div className="flow-body">
        <CardHeader data={data} name={data.extractorName} />
        <div className="flow-card-item">
          <span className="flow-item-name">{itemName(data.itemId)}</span>
        </div>
        <div className="flow-card-rate">{formatItemRate(data.rate, data.itemId)}</div>
      </div>
      <Handle type="source" position={Position.Right} className="rf-handle" />
    </div>
  );
}

function ProductNode({ data }) {
  return (
    <div className={`flow-card flow-card-product${data.excess ? " is-excess" : ""}`}>
      <Handle type="target" position={Position.Left} className="rf-handle" />
      <Icon id={data.itemId} size={34} className="flow-icon" />
      <div className="flow-body">
        <div className="flow-card-label">{data.excess ? "Excess byproduct" : "Output"}</div>
        <div className="flow-card-item">
          <span className="flow-item-name">{itemName(data.itemId)}</span>
        </div>
        <div className="flow-card-rate">{formatItemRate(data.rate, data.itemId)}</div>
      </div>
    </div>
  );
}

// Note: not "output" — that's a built-in React Flow type with its own styles.
const nodeTypes = {
  machine: MachineNode,
  source: SourceNode,
  product: ProductNode,
};

// A curved edge whose rate label can be nudged off the midpoint (data.dy) so
// labels where edges cross don't pile on top of each other.
function FlowEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style, markerEnd, data }) {
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  return (
    <>
      <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} />
      <EdgeLabelRenderer>
        <div
          className="flow-edge-label"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY + data.dy}px)`, color: data.color }}
        >
          {data.label}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const edgeTypes = { flow: FlowEdge };

// Estimated label box (12px bold text plus padding).
const labelBox = (text) => ({ w: text.length * 7 + 12, h: 20 });

// Moves overlapping edge labels apart vertically. Bezier midpoints sit halfway
// between the two handles, so label positions can be worked out from the
// node layout before anything renders.
function spreadLabels(edges, nodes) {
  const at = new Map(nodes.map((node) => [node.id, node.position]));
  const labels = edges
    .filter((edge) => at.has(edge.source) && at.has(edge.target))
    .map((edge) => {
      const from = at.get(edge.source);
      const to = at.get(edge.target);
      return {
        edge,
        x: (from.x + NODE_WIDTH + to.x) / 2,
        y: (from.y + to.y) / 2 + NODE_HEIGHT / 2,
        ...labelBox(edge.data.label),
      };
    });
  for (let pass = 0; pass < 30; pass++) {
    let moved = false;
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i];
        const b = labels[j];
        const overlapX = (a.w + b.w) / 2 - Math.abs(a.x - b.x);
        const gapY = b.y + b.edge.data.dy - (a.y + a.edge.data.dy);
        const overlapY = (a.h + b.h) / 2 + 2 - Math.abs(gapY);
        if (overlapX > 0 && overlapY > 0) {
          const push = overlapY / 2;
          const direction = gapY >= 0 ? 1 : -1;
          a.edge.data.dy -= push * direction;
          b.edge.data.dy += push * direction;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
}

const average = (values) => values.reduce((total, value) => total + value, 0) / values.length;

// Reorders each column so nodes sit level with what they connect to
// (barycenter heuristic), which removes most edge crossings.
function orderColumns(columns, links) {
  const predecessors = new Map();
  const successors = new Map();
  for (const { from, to } of links) {
    if (!successors.has(from)) successors.set(from, []);
    if (!predecessors.has(to)) predecessors.set(to, []);
    successors.get(from).push(to);
    predecessors.get(to).push(from);
  }

  const position = new Map();
  const reindex = (column) =>
    column.forEach((id, index) => position.set(id, index - (column.length - 1) / 2));
  columns.forEach(reindex);

  const sweep = (sequence, neighbors) =>
    sequence.forEach((column) => {
      const score = new Map(
        column.map((id) => {
          const linked = neighbors.get(id) ?? [];
          return [id, linked.length ? average(linked.map((other) => position.get(other))) : position.get(id)];
        })
      );
      column.sort((a, b) => score.get(a) - score.get(b));
      reindex(column);
    });

  for (let pass = 0; pass < 8; pass++) {
    sweep(columns.slice(1), predecessors);
    sweep(columns.slice(0, -1).reverse(), successors);
  }
  return position;
}

function buildGraphElements(plan) {
  const entries = [
    ...plan.rawInputs.map((input) => ({ ...input, type: "source", color: BUILDING_COLORS.extractor })),
    ...plan.nodes.map((node) => ({
      ...node,
      type: "machine",
      color: BUILDING_COLORS[node.buildingId] ?? "#94a3b8",
    })),
  ];
  const maxDepth = Math.max(0, ...entries.map((entry) => entry.depth));
  const products = [
    ...plan.targets.map((target) => ({ ...target, id: `output:${target.itemId}`, type: "product" })),
    ...plan.excess.map((entry) => ({ ...entry, id: `excess:${entry.itemId}`, type: "product", excess: true })),
  ];

  // Deepest ingredients on the left, final products in the last column.
  const columns = Array.from({ length: maxDepth + 2 }, () => []);
  entries.forEach((entry) => columns[maxDepth - entry.depth].push(entry.id));
  products.forEach((product) => columns[maxDepth + 1].push(product.id));

  const position = orderColumns(columns, plan.flows);
  const byId = new Map([...entries, ...products].map((entry) => [entry.id, entry]));

  const nodes = columns.flatMap((column, columnIndex) =>
    column.map((id) => ({
      id,
      type: byId.get(id).type,
      position: { x: columnIndex * COLUMN_WIDTH, y: position.get(id) * ROW_HEIGHT },
      data: byId.get(id),
    }))
  );

  const edges = plan.flows.map((flow) => {
    const overloaded = flow.lanes > 1;
    const color = overloaded ? OVERLOAD_COLOR : edgeColor(flow.itemId);
    const rate = formatItemRate(flow.rate, flow.itemId);
    return {
      id: `${flow.from}->${flow.to}:${flow.itemId}`,
      source: flow.from,
      target: flow.to,
      type: "flow",
      data: { label: overloaded ? `${rate} · ${flow.lanes}× ${flow.kind}s` : rate, color, dy: 0 },
      style: {
        stroke: color,
        strokeWidth: 2.5,
        strokeDasharray: overloaded ? "8 5" : undefined,
      },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
    };
  });
  spreadLabels(edges, nodes);

  const tallest = Math.max(1, ...columns.map((column) => column.length));
  const size = {
    width: columns.length * COLUMN_WIDTH - COLUMN_GAP,
    height: tallest * ROW_HEIGHT - ROW_GAP,
  };

  return { nodes, edges, size };
}

export default function ProductionGraph({ plan }) {
  const graphElements = useMemo(() => buildGraphElements(plan), [plan]);
  const [expanded, setExpanded] = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState(graphElements.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphElements.edges);

  useEffect(() => {
    setNodes(graphElements.nodes);
    setEdges(graphElements.edges);
  }, [graphElements, setNodes, setEdges]);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (event) => event.key === "Escape" && setExpanded(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  // Remount (and re-fit the view) when the set of nodes or the panel size changes.
  const layoutKey = `${expanded}|${graphElements.nodes.map((node) => node.id).join("|")}`;
  const { width, height } = graphElements.size;

  // Measure the panel so the starting view can be worked out before mounting.
  const wrapRef = useRef(null);
  const [panel, setPanel] = useState(null);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    setPanel({ w: el.clientWidth, h: el.clientHeight });
  }, [layoutKey]);

  const view = panel ? startingView(graphElements.nodes, panel) : null;

  return (
    <div
      ref={wrapRef}
      className={`production-graph${expanded ? " is-expanded" : ""}`}
      style={{
        aspectRatio: `${width + 80} / ${height + 80}`,
        // Tall enough to show every row at a readable zoom (capped to the screen).
        minHeight: `min(78vh, ${Math.max(380, Math.round(height * READABLE_ZOOM + VIEW_PADDING * 3))}px)`,
      }}
    >
      <button
        type="button"
        className="button secondary graph-expand"
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? "Close (Esc)" : "Expand"}
      </button>
      {view?.clipped && (
        <div className="graph-hint">
          Drag to pan · scroll to zoom{expanded ? "" : " · or Expand"}
        </div>
      )}
      {view && (
        <ReactFlow
          key={`${layoutKey}|${panel.w}x${panel.h}`}
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultViewport={view.viewport}
          minZoom={0.1}
          maxZoom={2}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#33363e" gap={24} />
          <Controls showInteractive={false} />
        </ReactFlow>
      )}
    </div>
  );
}

// Below this zoom the card text gets too small to read.
const READABLE_ZOOM = 0.72;
const VIEW_PADDING = 28;

// Fits the whole graph when that stays readable. Otherwise opens at a
// readable zoom on the raw-resources (left) end, vertically centred.
function startingView(nodes, panel) {
  const xs = nodes.map((node) => node.position.x);
  const ys = nodes.map((node) => node.position.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs) + NODE_WIDTH;
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys) + NODE_HEIGHT;
  const fit = Math.min(
    1.1,
    (panel.w - VIEW_PADDING * 2) / (maxX - minX),
    (panel.h - VIEW_PADDING * 2) / (maxY - minY)
  );
  const zoom = Math.max(fit, READABLE_ZOOM);
  const centreY = panel.h / 2 - ((minY + maxY) / 2) * zoom;
  const clipped = fit < READABLE_ZOOM;
  const x = clipped ? VIEW_PADDING - minX * zoom : panel.w / 2 - ((minX + maxX) / 2) * zoom;
  return { viewport: { x, y: centreY, zoom }, clipped };
}
