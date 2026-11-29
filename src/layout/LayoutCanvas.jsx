import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { beltTiers, categories, FOUNDATION, layoutBuildings, MAX_FLOOR, pipeTiers } from "./layoutData";
import {
  bounds,
  floorOf,
  followBuildings,
  footprint,
  intersects,
  isLine,
  isOverloaded,
  LIFT_SIZE,
  onFloor,
  LABEL_SIZE,
  newId,
  pointKey,
  portsOf,
  snapTo,
  translate,
  unionBounds,
} from "./geometry";
import { iconUrl } from "../utils/icons";

// Inlines <image> icons as data URLs; an SVG drawn to a canvas can't load
// external files.
async function inlineImages(svg) {
  const cache = new Map();
  const toDataUrl = async (href) => {
    if (!cache.has(href)) {
      cache.set(
        href,
        fetch(href)
          .then((res) => (res.ok ? res.blob() : null))
          .then(
            (blob) =>
              blob &&
              new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => resolve(null);
                reader.readAsDataURL(blob);
              })
          )
          .catch(() => null)
      );
    }
    return cache.get(href);
  };
  await Promise.all(
    [...svg.querySelectorAll("image")].map(async (image) => {
      const data = await toDataUrl(image.getAttribute("href"));
      if (data) image.setAttribute("href", data);
      else image.remove();
    })
  );
}

const MIN_SCALE = 1;
const MAX_SCALE = 80;
const BELT_WIDTH = 1.4;
const GRID_MARGIN_PX = 1500;
const PORT_RADIUS = 0.6;
const PORT_COLORS = { in: "#4ade80", out: "#fb923c" };
const CANVAS_BG = "#15161a";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Approximate glyph width as a fraction of font size.
const CHAR_WIDTH = 0.6;

// Font size that fits `text` within `width`, capped at `max`.
const fitFont = (text, width, max) => Math.min(max, (width * 0.9) / (Math.max(text.length, 1) * CHAR_WIDTH));

function truncate(text, width, fontSize) {
  const maxChars = Math.floor((width * 0.9) / (fontSize * CHAR_WIDTH));
  return text.length <= maxChars ? text : `${text.slice(0, Math.max(1, maxChars - 1))}…`;
}
const tierInfo = (kind, tier) => {
  const tiers = kind === "pipe" ? pipeTiers : beltTiers;
  return tiers.find((entry) => entry.tier === tier) ?? tiers[0];
};
const LINE_TOOLS = new Set(["belt", "pipe"]);

// Adds an L-shaped corner so belts stay axis-aligned. `verticalFirst` picks
// which way the corner bends (so belts leave/enter ports straight).
function withCorner(points, next, verticalFirst = false) {
  const last = points.at(-1);
  if (!last) return [next];
  if (last[0] === next[0] && last[1] === next[1]) return points;
  if (last[0] === next[0] || last[1] === next[1]) return [...points, next];
  const corner = verticalFirst ? [last[0], next[1]] : [next[0], last[1]];
  return [...points, corner, next];
}

function Port({ port, connected }) {
  const color = PORT_COLORS[port.dir];
  const fill = connected ? color : CANVAS_BG;
  if (port.kind === "pipe") {
    const r = PORT_RADIUS * 1.1;
    return (
      <path
        d={`M ${port.x} ${port.y - r} L ${port.x + r} ${port.y} L ${port.x} ${port.y + r} L ${port.x - r} ${port.y} Z`}
        fill={fill}
        stroke={color}
        strokeWidth={0.18}
      />
    );
  }
  return <circle cx={port.x} cy={port.y} r={PORT_RADIUS} fill={fill} stroke={color} strokeWidth={0.18} />;
}

function BuildingShape({ item, ghost = false, inert = false, connected }) {
  const def = layoutBuildings[item.type];
  const color = categories[def?.category]?.color ?? "#888";
  const [w, l] = def?.size ?? [4, 4];
  const [bw, bh] = footprint(item.type, item.rot);
  const cx = item.x + bw / 2;
  const cy = item.y + bh / 2;
  const isFoundation = item.type === "foundation";
  const name = def?.name ?? item.type;
  const fontSize = fitFont(name, bw, clamp(Math.min(bw, bh) / 5, 0.6, 2));
  const labelSize = Math.max(fontSize * 0.8, 0.7);
  const showText = Math.min(bw, bh) >= 3;
  const ports = portsOf(item);

  // Stack (top to bottom): icon, name, label — centred in the footprint.
  const iconSize = !isFoundation && Math.min(bw, bh) >= 4 ? clamp(Math.min(bw, bh) * 0.4, 1.5, 6) : 0;
  const labelLine = item.label ? labelSize * 1.3 : 0;
  const block = (iconSize ? iconSize + 0.4 : 0) + fontSize + labelLine;
  const top = cy - block / 2;
  const nameY = top + (iconSize ? iconSize + 0.4 : 0) + fontSize / 2;

  return (
    <g data-id={ghost || inert ? undefined : item.id} className={ghost ? "lp-ghost" : inert ? undefined : "lp-item"}>
      <g transform={`translate(${cx} ${cy}) rotate(${item.rot})`}>
        <rect
          x={-w / 2}
          y={-l / 2}
          width={w}
          height={l}
          rx={isFoundation ? 0 : 0.4}
          fill={color}
          fillOpacity={isFoundation ? 0.18 : 0.28}
          stroke={color}
          strokeWidth={isFoundation ? 0.08 : 0.18}
        />
      </g>
      {ports.map((port, index) => (
        <Port key={index} port={port} connected={connected?.has(pointKey([port.x, port.y]))} />
      ))}
      {showText && iconSize > 0 && (
        <image
          className="lp-icon"
          href={iconUrl(item.type)}
          x={cx - iconSize / 2}
          y={top}
          width={iconSize}
          height={iconSize}
        />
      )}
      {showText && !isFoundation && (
        <text
          x={cx}
          y={nameY}
          fontSize={fontSize}
          className="lp-text"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {name}
        </text>
      )}
      {showText && item.label && (
        <text
          x={cx}
          y={nameY + fontSize / 2 + labelLine / 2}
          fontSize={labelSize}
          className="lp-text muted-text"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          <title>{item.label}</title>
          {truncate(item.label, bw, labelSize)}
        </text>
      )}
    </g>
  );
}

// A conveyor belt (solid) or pipe (hollow tube look).
// `overloaded`: meant to carry more than its tier allows (red warning halo).
function Line({ points, kind = "belt", tier, id, draft = false, inert = false, overloaded = false }) {
  const { color } = tierInfo(kind, tier);
  const d = points.map((p) => p.join(",")).join(" ");
  const pipe = kind === "pipe";
  return (
    <g data-id={inert ? undefined : id} className={draft ? "lp-ghost" : inert ? undefined : "lp-item"}>
      {!inert && <polyline points={d} fill="none" stroke="transparent" strokeWidth={BELT_WIDTH * 2.5} />}
      {overloaded && (
        <polyline
          className="lp-overload"
          points={d}
          fill="none"
          stroke="#ef4444"
          strokeWidth={BELT_WIDTH * 2.4}
          strokeLinejoin="round"
          strokeDasharray="1.2 0.8"
          opacity={0.75}
        />
      )}
      <polyline
        points={d}
        fill="none"
        stroke={color}
        strokeWidth={pipe ? BELT_WIDTH * 0.9 : BELT_WIDTH}
        strokeLinejoin="round"
        markerEnd={`url(#lp-arrow-${kind}-${tier})`}
        strokeDasharray={draft ? "1 0.6" : undefined}
      />
      {pipe && (
        <polyline points={d} fill="none" stroke={CANVAS_BG} strokeWidth={BELT_WIDTH * 0.35} strokeLinejoin="round" />
      )}
    </g>
  );
}

// Conveyor lift between two floors: ▲ on its bottom floor, ▼ on its top floor.
function Lift({ item, floor, inert = false, connected }) {
  const up = floorOf(item) === floor;
  const half = LIFT_SIZE / 2;
  const linked = connected?.has(pointKey([item.x, item.y]));
  return (
    <g data-id={inert ? undefined : item.id} className={inert ? undefined : "lp-item"}>
      <rect
        x={item.x - half}
        y={item.y - half}
        width={LIFT_SIZE}
        height={LIFT_SIZE}
        rx={0.3}
        fill={linked ? "#38bdf8" : "#0f172a"}
        stroke="#38bdf8"
        strokeWidth={0.2}
      />
      <path
        d={up ? `M ${item.x - 0.6} ${item.y + 0.35} L ${item.x} ${item.y - 0.5} L ${item.x + 0.6} ${item.y + 0.35} Z` : `M ${item.x - 0.6} ${item.y - 0.35} L ${item.x} ${item.y + 0.5} L ${item.x + 0.6} ${item.y - 0.35} Z`}
        fill={linked ? "#0f172a" : "#38bdf8"}
      />
      <text x={item.x + half + 0.3} y={item.y + 0.4} fontSize={1.1} className="lp-text lift-text">
        {up ? `to floor ${item.toFloor + 1}` : `from floor ${floorOf(item) + 1}`}
      </text>
    </g>
  );
}

// Memoized so cursor movement (ghost preview) doesn't re-render every item.
const ItemsLayer = memo(function ItemsLayer({ items, selectedIds, floor, inert = false }) {
  const foundations = items.filter((it) => it.kind === "building" && it.type === "foundation");
  const others = items.filter((it) => it.kind === "building" && it.type !== "foundation");
  const lines = items.filter(isLine);
  const labels = items.filter((it) => it.kind === "label");
  const lifts = items.filter((it) => it.kind === "lift");
  const selected = inert ? [] : items.filter((it) => selectedIds.has(it.id));

  // A port counts as connected when a belt or pipe starts or ends on it.
  const connected = new Set();
  lines.forEach((line) => {
    connected.add(pointKey(line.points[0]));
    connected.add(pointKey(line.points.at(-1)));
  });

  return (
    <>
      {foundations.map((item) => (
        <BuildingShape key={item.id} item={item} inert={inert} />
      ))}
      {others.map((item) => (
        <BuildingShape key={item.id} item={item} inert={inert} connected={connected} />
      ))}
      {lines.map((item) => (
        <Line
          key={item.id}
          id={item.id}
          kind={item.kind}
          points={item.points}
          tier={item.tier}
          inert={inert}
          overloaded={isOverloaded(item)}
        />
      ))}
      {lifts.map((item) => (
        <Lift key={item.id} item={item} floor={floor} inert={inert} connected={connected} />
      ))}
      {labels.map((item) => (
        <text
          key={item.id}
          data-id={inert ? undefined : item.id}
          x={item.x}
          y={item.y}
          fontSize={LABEL_SIZE}
          className={inert ? "lp-label" : "lp-item lp-label"}
        >
          {item.text || "Label"}
        </text>
      ))}
      {selected.map((item) => {
        const b = bounds(item);
        const pad = 0.4;
        return (
          <rect
            key={`sel-${item.id}`}
            x={b.x - pad}
            y={b.y - pad}
            width={b.w + pad * 2}
            height={b.h + pad * 2}
            className="lp-selection"
          />
        );
      })}
    </>
  );
});

// Styles the exported PNG needs (the page stylesheet isn't available to a
// standalone SVG image).
const EXPORT_STYLE = `
  .lp-text { fill: #f4f4f5; font-weight: 600; font-family: system-ui, sans-serif; }
  .lp-text.muted-text { fill: #a1a1aa; font-weight: 400; }
  .lp-label { fill: #f59e0b; font-weight: 700; font-family: system-ui, sans-serif; }
`;

export default function LayoutCanvas({
  items,
  floor,
  history,
  selectedIds,
  setSelectedIds,
  tool,
  setTool,
  ghostRot,
  snap,
  beltTier,
  pipeTier,
  beltDraft,
  setBeltDraft,
  finishBelt,
  cursorRef,
  fitRequest,
  exportRef,
}) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const spaceRef = useRef(false);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [view, setView] = useState({ x: -8, y: -8, scale: 10 });
  const [cursor, setCursor] = useState(null);
  const [marquee, setMarquee] = useState(null);

  const viewRef = useRef(view);
  viewRef.current = view;

  const floorItems = items.filter((it) => onFloor(it, floor));
  // Faded guide: the floor below (lifts reaching up to this floor already show).
  const belowItems = floor > 0 ? items.filter((it) => floorOf(it) === floor - 1 && it.kind !== "lift") : [];

  // Track container size for the grid and fit-to-view.
  useLayoutEffect(() => {
    const el = containerRef.current;
    setSize({ w: el.clientWidth, h: el.clientHeight });
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hold Space to pan with the left mouse button.
  useEffect(() => {
    const down = (e) => {
      if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
        spaceRef.current = true;
        e.preventDefault();
      }
    };
    const up = (e) => {
      if (e.code === "Space") spaceRef.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Zoom around the cursor. Needs a non-passive listener to block page scroll.
  useEffect(() => {
    const svg = svgRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      setView((v) => {
        const scale = clamp(v.scale * Math.exp(-e.deltaY * 0.0015), MIN_SCALE, MAX_SCALE);
        const wx = px / v.scale + v.x;
        const wy = py / v.scale + v.y;
        return { scale, x: wx - px / scale, y: wy - py / scale };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, []);

  // Fit the current floor (or everything, if it's empty) into view.
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const floorRef = useRef(floor);
  floorRef.current = floor;
  useEffect(() => {
    if (!fitRequest) return;
    const all = itemsRef.current;
    const visible = all.filter((it) => onFloor(it, floorRef.current));
    const box = unionBounds(visible.length ? visible : all);
    if (!box) {
      setView({ x: -8, y: -8, scale: 10 });
      return;
    }
    const pad = 8;
    const el = containerRef.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const scale = clamp(Math.min(w / (box.w + pad * 2), h / (box.h + pad * 2)), MIN_SCALE, MAX_SCALE);
    setView({
      scale,
      x: box.x + box.w / 2 - w / scale / 2,
      y: box.y + box.h / 2 - h / scale / 2,
    });
  }, [fitRequest]);

  // PNG export of the current floor: clone the SVG, frame it on the floor's
  // contents, drop editing overlays, and draw it onto a canvas.
  useEffect(() => {
    if (!exportRef) return undefined;
    exportRef.current = async () => {
      const box = unionBounds(floorItems);
      if (!box) return null;
      const clone = svgRef.current.cloneNode(true);
      await inlineImages(clone);
      return new Promise((resolve) => {
        const pad = 4;
        const frame = { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 };
        const pxPerMeter = clamp(Math.floor(6000 / Math.max(frame.w, frame.h)), 4, 16);
        const width = Math.round(frame.w * pxPerMeter);
        const height = Math.round(frame.h * pxPerMeter);

        clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        clone.setAttribute("viewBox", `${frame.x} ${frame.y} ${frame.w} ${frame.h}`);
        clone.setAttribute("width", width);
        clone.setAttribute("height", height);
        clone.querySelectorAll(".lp-selection, .lp-ghost, .lp-marquee, .lp-below, .lp-port-hover, .lp-origin").forEach((el) => el.remove());
        const world = clone.querySelector(".lp-world");
        world.removeAttribute("transform");
        const grid = clone.querySelector(".lp-grid-rect");
        Object.entries({ x: frame.x, y: frame.y, width: frame.w, height: frame.h }).forEach(([k, v]) => grid.setAttribute(k, v));
        clone.querySelectorAll(".lp-grid-line").forEach((el) => el.setAttribute("stroke-width", 1.5 / pxPerMeter));
        const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
        style.textContent = EXPORT_STYLE;
        clone.insertBefore(style, clone.firstChild);

        const source = new XMLSerializer().serializeToString(clone);
        const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml" }));
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = CANVAS_BG;
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(image, 0, 0, width, height);
          URL.revokeObjectURL(url);
          canvas.toBlob(resolve, "image/png");
        };
        image.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(null);
        };
        image.src = url;
      });
    };
  });

  // Zoom around the middle of the canvas.
  const zoomBy = (factor) =>
    setView((v) => {
      const scale = clamp(v.scale * factor, MIN_SCALE, MAX_SCALE);
      const cx = v.x + size.w / v.scale / 2;
      const cy = v.y + size.h / v.scale / 2;
      return { scale, x: cx - size.w / scale / 2, y: cy - size.h / scale / 2 };
    });

  const toWorld = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const v = viewRef.current;
    return [(e.clientX - rect.left) / v.scale + v.x, (e.clientY - rect.top) / v.scale + v.y];
  };

  // Belt points snap onto a nearby building port, otherwise to the 1 m grid.
  const nearestPort = (world) => {
    if (!world) return null;
    const reach = Math.max(1.5, 14 / viewRef.current.scale);
    let best = null;
    let bestDistance = reach;
    floorItems.forEach((it) => {
      if (it.kind !== "building" && it.kind !== "lift") return;
      portsOf(it).forEach((port) => {
        // Belts connect to belt ports, pipes to pipe ports (drawn as diamonds).
        if (port.kind !== tool) return;
        const distance = Math.hypot(port.x - world[0], port.y - world[1]);
        if (distance < bestDistance) {
          best = port;
          bestDistance = distance;
        }
      });
    });
    return best;
  };
  const beltPoint = (world) => {
    const port = nearestPort(world);
    return port
      ? { point: [port.x, port.y], port }
      : { point: [snapTo(world[0], 1), snapTo(world[1], 1)], port: null };
  };
  // Leave/enter ports along their facing direction.
  const lastPortRef = useRef(null);
  const bendVertical = (fromPort, toPort) =>
    fromPort ? fromPort.ny !== 0 : toPort ? toPort.nx !== 0 : false;

  const placeTypeOf = (t) => (t.startsWith("place:") ? t.slice(6) : null);

  const ghostFor = (world) => {
    const type = placeTypeOf(tool);
    if (!type || !world) return null;
    const [w, h] = footprint(type, ghostRot);
    return {
      kind: "building",
      type,
      rot: ghostRot,
      x: snapTo(world[0] - w / 2, snap),
      y: snapTo(world[1] - h / 2, snap),
    };
  };

  const onPointerDown = (e) => {
    svgRef.current.setPointerCapture(e.pointerId);
    const world = toWorld(e);

    if (e.button === 1 || e.button === 2 || spaceRef.current || tool === "pan") {
      dragRef.current = { mode: "pan", sx: e.clientX, sy: e.clientY, view: viewRef.current };
      return;
    }
    if (e.button !== 0) return;

    const placeType = placeTypeOf(tool);
    if (placeType) {
      const ghost = ghostFor(world);
      history.commit([...items, { ...ghost, id: newId(), label: "", floor }]);
      return;
    }

    if (tool === "lift") {
      // A lift from this floor up to the next; belts snap onto it on both.
      if (floor >= MAX_FLOOR) return;
      const lift = {
        id: newId(),
        kind: "lift",
        x: snapTo(world[0], 1),
        y: snapTo(world[1], 1),
        floor,
        toFloor: floor + 1,
      };
      history.commit([...items, lift]);
      setSelectedIds(new Set([lift.id]));
      setTool("select");
      return;
    }

    if (tool === "label") {
      const label = {
        id: newId(),
        kind: "label",
        x: snapTo(world[0], 1),
        y: snapTo(world[1], 1),
        text: "Label",
        floor,
      };
      history.commit([...items, label]);
      setSelectedIds(new Set([label.id]));
      setTool("select");
      return;
    }

    if (LINE_TOOLS.has(tool)) {
      const { point, port } = beltPoint(world);
      const fromPort = beltDraft?.length ? lastPortRef.current : null;
      setBeltDraft((draft) => withCorner(draft ?? [], point, bendVertical(fromPort, port)));
      lastPortRef.current = port;
      return;
    }

    // Select tool
    const hitId = e.target.closest?.("[data-id]")?.dataset.id;
    if (hitId) {
      if (e.shiftKey) {
        const next = new Set(selectedIds);
        if (next.has(hitId)) next.delete(hitId);
        else next.add(hitId);
        setSelectedIds(next);
        return;
      }
      const selection = selectedIds.has(hitId) ? selectedIds : new Set([hitId]);
      if (selection !== selectedIds) setSelectedIds(selection);
      const anchor = bounds(items.find((it) => it.id === hitId));
      dragRef.current = {
        mode: "move",
        start: world,
        anchor,
        ids: selection,
        snapshot: items,
        moved: false,
      };
      return;
    }

    dragRef.current = {
      mode: "marquee",
      start: world,
      base: e.shiftKey ? selectedIds : new Set(),
    };
    if (!e.shiftKey) setSelectedIds(new Set());
  };

  const onPointerMove = (e) => {
    const world = toWorld(e);
    cursorRef.current = world;
    setCursor(world);

    const drag = dragRef.current;
    if (!drag) return;

    if (drag.mode === "pan") {
      const s = drag.view.scale;
      setView({
        ...drag.view,
        x: drag.view.x - (e.clientX - drag.sx) / s,
        y: drag.view.y - (e.clientY - drag.sy) / s,
      });
    } else if (drag.mode === "move") {
      // Snap the grabbed item to the grid; everything else keeps its offset.
      const dx = snapTo(drag.anchor.x + world[0] - drag.start[0], snap) - drag.anchor.x;
      const dy = snapTo(drag.anchor.y + world[1] - drag.start[1], snap) - drag.anchor.y;
      if (dx === drag.dx && dy === drag.dy) return;
      drag.dx = dx;
      drag.dy = dy;
      drag.moved = dx !== 0 || dy !== 0;
      const moved = drag.snapshot.map((it) => (drag.ids.has(it.id) ? translate(it, dx, dy) : it));
      // Belts/pipes attached to moved buildings stretch to follow them.
      history.preview(followBuildings(drag.snapshot, moved));
    } else if (drag.mode === "marquee") {
      const [x1, y1] = drag.start;
      const [x2, y2] = world;
      setMarquee({
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        w: Math.abs(x2 - x1),
        h: Math.abs(y2 - y1),
      });
    }
  };

  const onPointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;

    if (drag.mode === "move" && drag.moved) {
      history.checkpoint(drag.snapshot);
    } else if (drag.mode === "marquee") {
      if (marquee && (marquee.w > 0.5 || marquee.h > 0.5)) {
        const next = new Set(drag.base);
        floorItems.forEach((it) => {
          if (intersects(bounds(it), marquee)) next.add(it.id);
        });
        setSelectedIds(next);
      }
      setMarquee(null);
    }
  };

  const ghost = ghostFor(cursor);
  const hover = LINE_TOOLS.has(tool) && cursor ? beltPoint(cursor) : null;
  const draftKind = tool === "pipe" ? "pipe" : "belt";
  const draftTier = tool === "pipe" ? pipeTier : beltTier;
  const draftPreview =
    hover && beltDraft?.length
      ? withCorner(beltDraft, hover.point, bendVertical(lastPortRef.current, hover.port))
      : beltDraft;

  const showMinorGrid = view.scale >= 6;
  const cursorClass = tool === "pan" ? "pan" : tool === "select" ? "select" : "crosshair";

  return (
    <div ref={containerRef} className={`lp-canvas cursor-${cursorClass}`}>
      <svg
        ref={svgRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => setCursor(null)}
        onDoubleClick={() => LINE_TOOLS.has(tool) && finishBelt()}
        onContextMenu={(e) => e.preventDefault()}
      >
        <defs>
          <pattern id="lp-grid-minor" width={1} height={1} patternUnits="userSpaceOnUse">
            <path d="M 1 0 L 0 0 0 1" fill="none" stroke="#24262d" strokeWidth={1 / view.scale} className="lp-grid-line" />
          </pattern>
          <pattern id="lp-grid-major" width={FOUNDATION} height={FOUNDATION} patternUnits="userSpaceOnUse">
            {showMinorGrid && <rect width={FOUNDATION} height={FOUNDATION} fill="url(#lp-grid-minor)" />}
            <path
              d={`M ${FOUNDATION} 0 L 0 0 0 ${FOUNDATION}`}
              fill="none"
              stroke="#363a44"
              strokeWidth={1.2 / view.scale}
              className="lp-grid-line"
            />
          </pattern>
          {[
            ...beltTiers.map((t) => ({ ...t, kind: "belt" })),
            ...pipeTiers.map((t) => ({ ...t, kind: "pipe" })),
          ].map((t) => (
            <marker
              key={`${t.kind}-${t.tier}`}
              id={`lp-arrow-${t.kind}-${t.tier}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="2.2"
              markerHeight="2.2"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={t.color} />
            </marker>
          ))}
        </defs>

        <g className="lp-world" transform={`scale(${view.scale}) translate(${-view.x} ${-view.y})`}>
          {/* Oversized by a screen-space margin so the grid never shows an
              edge, even before a resize has been measured. */}
          <rect
            className="lp-grid-rect"
            x={view.x - GRID_MARGIN_PX / view.scale}
            y={view.y - GRID_MARGIN_PX / view.scale}
            width={(size.w + GRID_MARGIN_PX * 2) / view.scale}
            height={(size.h + GRID_MARGIN_PX * 2) / view.scale}
            fill="url(#lp-grid-major)"
          />
          {/* Origin marker, only on an empty floor (it would sit on top of content otherwise) */}
          {floorItems.length === 0 && (
            <circle className="lp-origin" cx={0} cy={0} r={0.5} fill="#f59e0b" opacity={0.6} />
          )}

          {belowItems.length > 0 && (
            <g className="lp-below">
              <ItemsLayer items={belowItems} selectedIds={selectedIds} floor={floor - 1} inert />
            </g>
          )}

          <ItemsLayer items={floorItems} selectedIds={selectedIds} floor={floor} />

          {ghost && <BuildingShape item={ghost} ghost />}
          {draftPreview?.length > 1 && <Line points={draftPreview} kind={draftKind} tier={draftTier} draft />}
          {hover?.port && (
            <circle className="lp-port-hover" cx={hover.port.x} cy={hover.port.y} r={PORT_RADIUS * 2} />
          )}
          {marquee && (
            <rect x={marquee.x} y={marquee.y} width={marquee.w} height={marquee.h} className="lp-marquee" />
          )}
        </g>
      </svg>

      {floorItems.length === 0 && !placeTypeOf(tool) && !beltDraft && (
        <div className="lp-empty">
          <strong>{floor > 0 ? `Floor ${floor + 1} is empty` : "Start your layout"}</strong>
          Pick a building from the list, then click here to place it. Or use{" "}
          <em>Send to Layout Planner</em> in the Calculator to drop in a whole plan.
        </div>
      )}

      <div className="lp-hud">
        {floor > 0 && <span>Floor {floor + 1} · floor {floor} shown faded</span>}
        {cursor && (
          <span>
            {Math.round(cursor[0])}, {Math.round(cursor[1])} m
          </span>
        )}
        {/* Buttons too, since touchscreens have no scroll wheel. */}
        <span className="lp-zoom">
          <button type="button" onClick={() => zoomBy(1 / 1.4)} aria-label="Zoom out" title="Zoom out">
            −
          </button>
          {Math.round((view.scale / 10) * 100)}%
          <button type="button" onClick={() => zoomBy(1.4)} aria-label="Zoom in" title="Zoom in">
            +
          </button>
        </span>
      </div>
    </div>
  );
}
