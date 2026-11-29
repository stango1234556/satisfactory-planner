import { beltTiers, layoutBuildings, pipeTiers } from "./layoutData";

// Layout items (all coordinates in meters; `floor` defaults to 0):
//   { id, kind: "building", type, x, y, rot, label, floor }  x/y = top-left of footprint
//   { id, kind: "belt" | "pipe", points: [[x, y], ...], tier, floor, rate?, itemId? }
//   { id, kind: "label", x, y, text, floor }
//   { id, kind: "lift", x, y, floor, toFloor }  conveyor lift; x/y = centre
// `rate` (items/min) on a belt is what it's meant to carry, for tier checks.

export const newId = () => Math.random().toString(36).slice(2, 10);

// Belts and pipes are both drawn as polylines.
export const isLine = (item) => item.kind === "belt" || item.kind === "pipe";

// Max throughput of a belt/pipe item's tier.
export const lineCapacity = (item) => {
  const tiers = item.kind === "pipe" ? pipeTiers : beltTiers;
  return (tiers.find((t) => t.tier === item.tier) ?? tiers[0]).rate;
};

// A belt/pipe meant to carry more than its tier can.
export const isOverloaded = (item) => isLine(item) && item.rate > 0 && item.rate > lineCapacity(item) + 1e-6;

export const snapTo = (value, step) => Math.round(value / step) * step;

export function footprint(type, rot = 0) {
  const [w, l] = layoutBuildings[type]?.size ?? [4, 4];
  return rot % 180 === 0 ? [w, l] : [l, w];
}

export const LABEL_SIZE = 2; // font size in meters
export const LIFT_SIZE = 2; // conveyor lift footprint (meters)

export function bounds(item) {
  if (item.kind === "lift") {
    return { x: item.x - LIFT_SIZE / 2, y: item.y - LIFT_SIZE / 2, w: LIFT_SIZE, h: LIFT_SIZE };
  }
  if (item.kind === "building") {
    const [w, h] = footprint(item.type, item.rot);
    return { x: item.x, y: item.y, w, h };
  }
  if (isLine(item)) {
    const xs = item.points.map((p) => p[0]);
    const ys = item.points.map((p) => p[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }
  // Labels: rough text box, anchored at the left baseline.
  const w = Math.max(2, (item.text?.length ?? 1) * LABEL_SIZE * 0.55);
  return { x: item.x, y: item.y - LABEL_SIZE, w, h: LABEL_SIZE * 1.25 };
}

export function unionBounds(list) {
  if (!list.length) return null;
  const boxes = list.map(bounds);
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.w));
  const bottom = Math.max(...boxes.map((b) => b.y + b.h));
  return { x, y, w: right - x, h: bottom - y };
}

export function intersects(a, b) {
  return a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
}

export function translate(item, dx, dy) {
  if (isLine(item)) {
    return { ...item, points: item.points.map(([x, y]) => [x + dx, y + dy]) };
  }
  return { ...item, x: item.x + dx, y: item.y + dy };
}

// Rotates items 90° clockwise around the exact center of their combined
// bounds, like the game does. Not re-snapped to the grid: snapping odd-sized
// footprints would make the group drift a little with every rotation.
export function rotateGroup(list) {
  const box = unionBounds(list);
  if (!box) return list;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const half = (v) => snapTo(v, 0.5);
  const turn = ([x, y]) => [half(cx - (y - cy)), half(cy + (x - cx))];

  return list.map((item) => {
    if (isLine(item)) {
      return { ...item, points: item.points.map(turn) };
    }
    if (item.kind === "label" || item.kind === "lift") {
      const [x, y] = turn([item.x, item.y]);
      return { ...item, x, y };
    }
    const b = bounds(item);
    const [nx, ny] = turn([b.x + b.w / 2, b.y + b.h / 2]);
    const rot = (item.rot + 90) % 360;
    const [w, h] = footprint(item.type, rot);
    return { ...item, rot, x: half(nx - w / 2), y: half(ny - h / 2) };
  });
}

// Floor an item is on (items saved before floors existed are on floor 0).
export const floorOf = (item) => item.floor ?? 0;

// Whether an item shows on floor `f`: lifts appear on both floors they link.
export const onFloor = (item, f) =>
  floorOf(item) === f || (item.kind === "lift" && item.toFloor === f);

// Belt/pipe belongs to a port of something that can be connected to.
const hasPorts = (item) => item.kind === "building" || item.kind === "lift";

const SIDE_NORMALS = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
const clean = (v) => Math.round(v * 1000) / 1000;

/**
 * World positions of a building's connection points:
 * [{ x, y, nx, ny, dir, kind }] where (nx, ny) points out of the building.
 */
export function portsOf(item) {
  // A lift has one belt connection in its centre, usable from either floor.
  if (item.kind === "lift") return [{ x: clean(item.x), y: clean(item.y), nx: 0, ny: 0, dir: "in", kind: "belt" }];
  const def = layoutBuildings[item.type];
  if (!def?.ports?.length) return [];
  const [w, l] = def.size;
  const [bw, bh] = footprint(item.type, item.rot);
  const cx = item.x + bw / 2;
  const cy = item.y + bh / 2;
  const angle = (item.rot * Math.PI) / 180;
  const cos = Math.round(Math.cos(angle));
  const sin = Math.round(Math.sin(angle));
  const turn = ([x, y]) => [x * cos - y * sin, x * sin + y * cos];

  const perSide = {};
  def.ports.forEach((p) => (perSide[p.side] = (perSide[p.side] ?? 0) + 1));
  const seen = {};

  return def.ports.map((p) => {
    const index = (seen[p.side] = (seen[p.side] ?? -1) + 1);
    const t = (index + 1) / (perSide[p.side] + 1);
    const local = {
      top: [-w / 2 + w * t, -l / 2],
      bottom: [-w / 2 + w * t, l / 2],
      left: [-w / 2, -l / 2 + l * t],
      right: [w / 2, -l / 2 + l * t],
    }[p.side];
    const [x, y] = turn(local);
    const [nx, ny] = turn(SIDE_NORMALS[p.side]);
    return { x: clean(cx + x), y: clean(cy + y), nx, ny, dir: p.dir, kind: p.kind };
  });
}

export const pointKey = ([x, y]) => `${clean(x)},${clean(y)}`;

const samePoint = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;

/**
 * Makes a polyline axis-aligned again after a point moved: adds an L-corner
 * wherever a segment went diagonal, then drops duplicate points and
 * redundant points in the middle of straight runs.
 */
export function orthogonalize(points, verticalFirstAtEnd = false) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prev = out.at(-1);
    const next = points[i];
    if (Math.abs(prev[0] - next[0]) > 1e-6 && Math.abs(prev[1] - next[1]) > 1e-6) {
      const isLast = i === points.length - 1;
      out.push(isLast && verticalFirstAtEnd ? [prev[0], next[1]] : [next[0], prev[1]]);
    }
    out.push(next);
  }
  const deduped = out.filter((p, i) => i === 0 || !samePoint(p, out[i - 1]));
  return deduped.filter((p, i) => {
    if (i === 0 || i === deduped.length - 1) return true;
    const a = deduped[i - 1];
    const b = deduped[i + 1];
    const straight =
      (Math.abs(a[0] - p[0]) < 1e-6 && Math.abs(p[0] - b[0]) < 1e-6) ||
      (Math.abs(a[1] - p[1]) < 1e-6 && Math.abs(p[1] - b[1]) < 1e-6);
    return !straight;
  });
}

// Moves one end of a polyline to `target`, bending the run next to it so it
// stays axis-aligned. `normal` is the port's facing, so the line enters it
// straight.
function moveLineEnd(points, atStart, target, normal) {
  const list = atStart ? [...points].reverse() : [...points];
  const old = list.at(-1);
  const dx = target[0] - old[0];
  const dy = target[1] - old[1];
  if (list.length > 2) {
    // Slide the neighbouring corner with the end so the last run keeps its direction.
    const prev = list.at(-2);
    const vertical = Math.abs(prev[0] - old[0]) < 1e-6;
    list[list.length - 2] = vertical ? [prev[0] + dx, prev[1]] : [prev[0], prev[1] + dy];
  }
  list[list.length - 1] = target;
  // Enter a top/bottom port vertically (so bend horizontally first), and a
  // left/right port horizontally (bend vertically first).
  const result = orthogonalize(list, normal ? normal[0] !== 0 : false);
  return atStart ? result.reverse() : result;
}

/**
 * After buildings move or rotate (`before` → `after`), drags the ends of
 * belts and pipes that were attached to their ports along with them.
 * Lines that moved themselves (e.g. were selected too) are left alone.
 */
export function followBuildings(before, after) {
  const beforeById = new Map(before.map((it) => [it.id, it]));
  // Port key → { id, index } for buildings that changed.
  const attached = new Map();
  const changed = new Map();
  after.forEach((it) => {
    const old = beforeById.get(it.id);
    if (!hasPorts(it) || !old || old === it) return;
    if (old.x === it.x && old.y === it.y && old.rot === it.rot && floorOf(old) === floorOf(it)) return;
    changed.set(it.id, it);
    // Lifts connect on two floors.
    const floors = old.kind === "lift" ? [floorOf(old), old.toFloor] : [floorOf(old)];
    portsOf(old).forEach((port, index) =>
      floors.forEach((f) => attached.set(`${f}:${pointKey([port.x, port.y])}`, { id: it.id, index }))
    );
  });
  if (!attached.size) return after;

  return after.map((it) => {
    if (!isLine(it) || beforeById.get(it.id) !== it) return it;
    let points = it.points;
    [true, false].forEach((atStart) => {
      const end = atStart ? points[0] : points.at(-1);
      const hit = attached.get(`${floorOf(it)}:${pointKey(end)}`);
      if (!hit) return;
      const building = changed.get(hit.id);
      if (!onFloor(building, floorOf(it))) return; // moved to another floor: detach
      const port = portsOf(building)[hit.index];
      points = moveLineEnd(points, atStart, [port.x, port.y], [port.nx, port.ny]);
    });
    return points === it.points ? it : { ...it, points };
  });
}

export function beltLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return total;
}

const MANIFOLD = {
  LANE: 6, // height of one input/output belt lane
  MARGIN: 6, // belt run-in before the first machine / run-out after the last
  GAP: 3, // between machines
  ROW_GAP: 6, // between wrapped rows of the same recipe
  MAX_PER_ROW: 10, // long rows wrap so one recipe doesn't stretch forever
};

// Lowest belt/pipe tier that can carry `rate` (the top tier if none can).
const tierFor = (tiers, rate) => (tiers.find((t) => t.rate + 1e-6 >= rate) ?? tiers.at(-1)).tier;

const line = (kind, points, rate, itemId) => ({
  id: newId(),
  kind,
  points,
  tier: tierFor(kind === "pipe" ? pipeTiers : beltTiers, rate),
  rate,
  itemId,
});

/**
 * One row of `n` machines with a manifold, relative to (0, 0): an input lane
 * per ingredient above the machines (belt + a splitter over each input port,
 * or a pipe), and an output lane per product below (merger under each output
 * port, or a pipe).
 */
function manifoldRow(entry, n) {
  const { LANE, MARGIN, GAP } = MANIFOLD;
  const [w, h] = footprint(entry.buildingId, 0);
  const inputs = entry.inputs ?? [];
  const outputs = entry.outputs ?? [];
  const width = MARGIN * 2 + n * w + (n - 1) * GAP;
  const machinesTop = inputs.length ? inputs.length * LANE + 2 : 0;
  const outputsTop = machinesTop + h + 2;
  const result = [];

  const machines = Array.from({ length: n }, (_, i) => ({
    id: newId(),
    kind: "building",
    type: entry.buildingId,
    x: MARGIN + i * (w + GAP),
    y: machinesTop,
    rot: 0,
    label: entry.label.split(" @ ")[0],
  }));
  result.push(...machines);
  const machinePorts = machines.map(portsOf);
  // The k-th solid ingredient uses the k-th belt input port, fluids the pipe ports.
  const portFor = (ports, dir, fluid, index) =>
    ports.filter((p) => p.dir === dir && p.kind === (fluid ? "pipe" : "belt"))[index];

  const lanes = (list, dir) => {
    const counters = { belt: 0, pipe: 0 };
    list.forEach((flow, k) => {
      const kind = flow.fluid ? "pipe" : "belt";
      const index = counters[kind]++;
      const laneY = dir === "in" ? k * LANE + LANE / 2 : outputsTop + k * LANE + LANE / 2;
      const perMachine = flow.rate / entry.count;
      const xs = [];
      machines.forEach((_, mi) => {
        const port = portFor(machinePorts[mi], dir, flow.fluid, index);
        if (!port) return;
        xs.push(port.x);
        if (flow.fluid) {
          const drop = dir === "in" ? [[port.x, laneY], [port.x, port.y]] : [[port.x, port.y], [port.x, laneY]];
          result.push(line("pipe", drop, perMachine, flow.itemId));
        } else if (dir === "in") {
          result.push({ id: newId(), kind: "building", type: "splitter", x: port.x - 2, y: laneY - 2, rot: 0, label: "" });
          result.push(line("belt", [[port.x, laneY + 2], [port.x, port.y]], perMachine, flow.itemId));
        } else {
          result.push({ id: newId(), kind: "building", type: "merger", x: port.x - 2, y: laneY - 2, rot: 0, label: "" });
          result.push(line("belt", [[port.x, port.y], [port.x, laneY - 2]], perMachine, flow.itemId));
        }
      });
      if (!xs.length) return;
      const total = perMachine * xs.length;
      const main =
        dir === "in" ? [[0, laneY], [Math.max(...xs), laneY]] : [[Math.min(...xs), laneY], [width, laneY]];
      result.push(line(kind, main, total, flow.itemId));
    });
  };
  lanes(inputs, "in");
  lanes(outputs, "out");

  const height = outputs.length ? outputsTop + outputs.length * LANE : machinesTop + h;
  return { items: result, width, height };
}

// A labelled block for one recipe: its machines in manifold rows.
function planBlock(entry) {
  const { MAX_PER_ROW, ROW_GAP } = MANIFOLD;
  const items = [{ id: newId(), kind: "label", x: 0, y: LABEL_SIZE, text: `${entry.count}× ${entry.label}` }];
  let y = LABEL_SIZE + 2;
  let width = 0;
  for (let placed = 0; placed < entry.count; placed += MAX_PER_ROW) {
    const row = manifoldRow(entry, Math.min(MAX_PER_ROW, entry.count - placed));
    items.push(...row.items.map((item) => translate(item, 0, y)));
    y += row.height + ROW_GAP;
    width = Math.max(width, row.width);
  }
  return { items, width, height: y - ROW_GAP };
}

/**
 * Turns a calculator plan into labelled blocks, one per recipe, each with
 * belt/pipe manifolds feeding its machines, placed below any existing content.
 */
export function arrangePlan(entries, existing) {
  const ROW_GAP = 10;
  const COLUMN_GAP = 16;
  const TARGET_ASPECT = 1.6; // roughly the shape of the canvas
  const existingBox = unionBounds(existing);
  const top = existingBox ? Math.ceil(existingBox.y + existingBox.h + 16) : 0;
  const left = existingBox ? Math.floor(existingBox.x) : 0;

  // Deepest ingredients first so the layout reads like the chain.
  const blocks = [...entries]
    .reverse()
    .filter((entry) => entry.count > 0 && layoutBuildings[entry.buildingId])
    .map(planBlock);
  if (!blocks.length) return [];

  // Split the blocks into side-by-side columns so the result isn't one very
  // tall strip.
  const totalHeight = blocks.reduce((sum, b) => sum + b.height + ROW_GAP, 0);
  const typicalWidth = Math.max(...blocks.map((b) => b.width)) + COLUMN_GAP;
  const columnCount = Math.max(1, Math.round(Math.sqrt((TARGET_ASPECT * totalHeight) / typicalWidth)));
  const columnHeight = totalHeight / columnCount;

  const result = [];
  let x = left;
  let y = top;
  let columnWidth = 0;
  blocks.forEach((block, index) => {
    if (index > 0 && y - top + block.height / 2 > columnHeight) {
      x += columnWidth + COLUMN_GAP;
      y = top;
      columnWidth = 0;
    }
    result.push(...block.items.map((item) => translate(item, x, y)));
    y += block.height + ROW_GAP;
    columnWidth = Math.max(columnWidth, block.width);
  });

  return result;
}
