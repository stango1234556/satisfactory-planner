import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import LayoutCanvas from "../layout/LayoutCanvas";
import { useHistory } from "../layout/useHistory";
import {
  beltTiers,
  categories,
  FOUNDATION,
  layoutBuildings,
  MAX_FLOOR,
  pipeTiers,
  SNAP_OPTIONS,
} from "../layout/layoutData";
import {
  arrangePlan,
  beltLength,
  floorOf,
  followBuildings,
  isLine,
  newId,
  rotateGroup,
  snapTo,
  translate,
  unionBounds,
} from "../layout/geometry";
import { decodeState, encodeState, formatNumber, readSaved, writeSaved } from "../utils/format";

const STORAGE_KEY = "sp-layout";

const TOOLS = [
  { id: "select", label: "Select", key: "V" },
  { id: "pan", label: "Pan", key: "H" },
  { id: "belt", label: "Belt", key: "B" },
  { id: "pipe", label: "Pipe", key: "P" },
  { id: "label", label: "Label", key: "T" },
];

const SHORTCUTS = [
  ["Click palette", "Place building (click repeatedly)"],
  ["R", "Rotate selection / building being placed"],
  ["Drag", "Move · drag empty space to box-select"],
  ["Shift+click", "Add/remove from selection"],
  ["Space+drag / right-drag", "Pan · scroll to zoom"],
  ["B / P, then click", "Draw belt / pipe · snaps to ports · double-click or Enter to finish"],
  ["Move a building", "Attached belts and pipes follow"],
  ["PgUp / PgDn", "Move selection up / down a floor"],
  ["[ / ]", "View floor below / above"],
  ["Ctrl+C / V / D", "Copy / paste at cursor / duplicate"],
  ["Ctrl+Z / Ctrl+Y", "Undo / redo"],
  ["Arrows", "Nudge (Shift = 1 foundation)"],
  ["Del", "Delete selection"],
  ["F", "Fit view to layout"],
  ["Esc", "Cancel / deselect"],
];

function isValidItem(item) {
  if (!item || typeof item.id !== "string") return false;
  if (item.kind === "building") return Boolean(layoutBuildings[item.type]);
  if (isLine(item)) {
    return (
      Array.isArray(item.points) &&
      item.points.length >= 2 &&
      item.points.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
    );
  }
  return item.kind === "label";
}

// Validates loaded items and keeps floors within range.
function cleanItems(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(isValidItem).map((item) => {
    const floor = Math.round(Number(item.floor) || 0);
    return { ...item, floor: Math.min(MAX_FLOOR, Math.max(0, floor)) };
  });
}

function loadInitialItems(location) {
  let loaded = readSaved(STORAGE_KEY)?.items;
  if (location.hash.startsWith("#layout=")) {
    loaded = decodeState(location.hash.slice(8))?.items ?? loaded;
  }
  const valid = cleanItems(loaded);
  const plan = location.state?.importPlan;
  return plan ? [...valid, ...arrangePlan(plan, valid)] : valid;
}

function downloadFile(name, content) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export default function LayoutPlannerPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const history = useHistory(() => loadInitialItems(location));
  const items = history.value;

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [tool, setToolState] = useState("select");
  const [ghostRot, setGhostRot] = useState(0);
  const [snap, setSnap] = useState(1);
  const [beltTier, setBeltTier] = useState(1);
  const [pipeTier, setPipeTier] = useState(1);
  const [beltDraft, setBeltDraft] = useState(null);
  const [fitRequest, setFitRequest] = useState(() =>
    location.state?.importPlan || location.hash ? 1 : 0
  );
  const [notice, setNotice] = useState("");
  const [floor, setFloorState] = useState(0);
  const clipboardRef = useRef([]);
  const cursorRef = useRef(null);
  const fileInputRef = useRef(null);
  const exportRef = useRef(null);

  // One-shot inputs (calculator import, share link) are consumed on load so a
  // later visit doesn't import them again; the result is already saved.
  const consumedRef = useRef(false);
  useEffect(() => {
    if (consumedRef.current) return;
    consumedRef.current = true;
    if (location.state?.importPlan || location.hash) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  useEffect(() => writeSaved(STORAGE_KEY, { items }), [items]);

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2000);
  };

  const selectedItems = items.filter((it) => selectedIds.has(it.id));

  // Belts/pipes attached to buildings that moved or rotated follow them.
  const replaceItems = (updated) => {
    const map = new Map(updated.map((it) => [it.id, it]));
    history.commit(followBuildings(items, items.map((it) => map.get(it.id) ?? it)));
  };

  const updateItem = (id, patch) => replaceItems([{ ...items.find((it) => it.id === id), ...patch }]);

  const finishBelt = () => {
    if (beltDraft?.length >= 2) {
      const kind = tool === "pipe" ? "pipe" : "belt";
      const tier = kind === "pipe" ? pipeTier : beltTier;
      history.commit([...items, { id: newId(), kind, points: beltDraft, tier, floor }]);
    }
    setBeltDraft(null);
  };

  const setTool = (next) => {
    finishBelt();
    setToolState(next);
  };

  const deleteSelected = () => {
    if (!selectedIds.size) return;
    history.commit(items.filter((it) => !selectedIds.has(it.id)));
    setSelectedIds(new Set());
  };

  const rotateSelected = () => {
    if (tool.startsWith("place:")) setGhostRot((r) => (r + 90) % 360);
    else if (selectedItems.length) replaceItems(rotateGroup(selectedItems));
  };

  const nudge = (dx, dy) => {
    if (selectedItems.length) replaceItems(selectedItems.map((it) => translate(it, dx, dy)));
  };

  const setFloor = (next) => {
    const target = Math.min(MAX_FLOOR, Math.max(0, next));
    if (target === floor) return;
    finishBelt();
    setSelectedIds(new Set());
    setFloorState(target);
  };

  // Moves the selection up/down a floor and follows it there.
  const moveSelectionToFloor = (delta) => {
    if (!selectedItems.length) return;
    const target = floor + delta;
    if (target < 0 || target > MAX_FLOOR) return;
    replaceItems(selectedItems.map((it) => ({ ...it, floor: target })));
    setFloorState(target);
    flash(`Moved ${selectedItems.length} item${selectedItems.length === 1 ? "" : "s"} to floor ${target + 1}`);
  };

  const exportPng = async () => {
    const blob = await exportRef.current?.();
    if (blob) downloadFile(`factory-layout-floor-${floor + 1}.png`, blob);
    else flash("Nothing on this floor to export");
  };

  const pasteItems = (source, offset) => {
    if (!source.length) return;
    const copies = source.map((it) => ({ ...translate(it, offset[0], offset[1]), id: newId(), floor }));
    history.commit([...items, ...copies]);
    setSelectedIds(new Set(copies.map((it) => it.id)));
  };

  const paste = () => {
    const clip = clipboardRef.current;
    const box = unionBounds(clip);
    if (!box) return;
    const target = cursorRef.current ?? [box.x + FOUNDATION, box.y + FOUNDATION];
    pasteItems(clip, [snapTo(target[0] - box.x, snap), snapTo(target[1] - box.y, snap)]);
  };

  const duplicate = () => {
    const box = unionBounds(selectedItems);
    if (box) pasteItems(selectedItems, [Math.ceil((box.w + 2) / snap) * snap, 0]);
  };

  const exportJson = () =>
    downloadFile("factory-layout.json", JSON.stringify({ version: 1, items }, null, 2));

  const importJson = async (file) => {
    try {
      const data = JSON.parse(await file.text());
      const loaded = cleanItems(Array.isArray(data) ? data : data.items);
      history.commit(loaded);
      setSelectedIds(new Set());
      setFitRequest((n) => n + 1);
      flash(`Imported ${loaded.length} items`);
    } catch {
      flash("Could not read that file");
    }
  };

  const shareLink = async () => {
    const url = `${window.location.origin}/layout#layout=${encodeState({ items })}`;
    try {
      await navigator.clipboard.writeText(url);
      flash("Share link copied");
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  const clearAll = () => {
    if (items.length && window.confirm("Remove everything from this layout?")) {
      history.commit([]);
      setSelectedIds(new Set());
    }
  };

  // Keyboard shortcuts. The handler is refreshed every render so it always
  // sees current state; the listener itself is attached once.
  const keyHandlerRef = useRef(null);
  keyHandlerRef.current = (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const step = e.shiftKey ? FOUNDATION : snap;

    const actions = {
      z: ctrl && (() => (e.shiftKey ? history.redo() : history.undo())),
      y: ctrl && history.redo,
      c: ctrl && (() => (clipboardRef.current = selectedItems)),
      v: ctrl ? paste : () => setTool("select"),
      d: ctrl && duplicate,
      a: ctrl && (() => setSelectedIds(new Set(items.filter((it) => floorOf(it) === floor).map((it) => it.id)))),
      pageup: () => moveSelectionToFloor(1),
      pagedown: () => moveSelectionToFloor(-1),
      "[": !ctrl && (() => setFloor(floor - 1)),
      "]": !ctrl && (() => setFloor(floor + 1)),
      h: !ctrl && (() => setTool("pan")),
      b: !ctrl && (() => setTool("belt")),
      p: !ctrl && (() => setTool("pipe")),
      t: !ctrl && (() => setTool("label")),
      r: !ctrl && rotateSelected,
      f: !ctrl && (() => setFitRequest((n) => n + 1)),
      delete: deleteSelected,
      backspace: deleteSelected,
      enter: finishBelt,
      escape: () => {
        if (beltDraft) setBeltDraft(null);
        else if (tool !== "select") setToolState("select");
        else setSelectedIds(new Set());
      },
      arrowleft: () => nudge(-step, 0),
      arrowright: () => nudge(step, 0),
      arrowup: () => nudge(0, -step),
      arrowdown: () => nudge(0, step),
    };

    const action = actions[key];
    if (action) {
      e.preventDefault();
      action();
    }
  };

  useEffect(() => {
    const onKey = (e) => keyHandlerRef.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Stats
  const buildingItems = items.filter((it) => it.kind === "building");
  const counts = new Map();
  buildingItems.forEach((it) => counts.set(it.type, (counts.get(it.type) || 0) + 1));
  const consumption = buildingItems.reduce(
    (sum, it) => sum + Math.max(0, layoutBuildings[it.type].powerMw),
    0
  );
  const generation = buildingItems.reduce(
    (sum, it) => sum - Math.min(0, layoutBuildings[it.type].powerMw),
    0
  );
  const lineLength = (kind) =>
    items.filter((it) => it.kind === kind).reduce((sum, it) => sum + beltLength(it.points), 0);
  const totalBelt = lineLength("belt");
  const totalPipe = lineLength("pipe");
  const area = unionBounds(items);
  const floorCounts = new Map();
  items.forEach((it) => floorCounts.set(floorOf(it), (floorCounts.get(floorOf(it)) || 0) + 1));

  const single = selectedItems.length === 1 ? selectedItems[0] : null;
  const selectedBelts = selectedItems.filter((it) => it.kind === "belt");
  const selectedPipes = selectedItems.filter((it) => it.kind === "pipe");

  return (
    <main className="layout-page">
      <div className="lp-toolbar">
        <div className="segmented">
          {TOOLS.map((entry) => (
            <button
              key={entry.id}
              className={tool === entry.id ? "active" : ""}
              onClick={() => setTool(entry.id)}
              title={`${entry.label} (${entry.key})`}
            >
              {entry.label}
            </button>
          ))}
        </div>

        {/* Belt/pipe tiers only matter while drawing them; otherwise show snap. */}
        {tool === "belt" ? (
          <label className="inline">
            Belt
            <select value={beltTier} onChange={(e) => setBeltTier(Number(e.target.value))}>
              {beltTiers.map((t) => (
                <option key={t.tier} value={t.tier}>
                  {t.name} ({t.rate}/min)
                </option>
              ))}
            </select>
          </label>
        ) : tool === "pipe" ? (
          <label className="inline">
            Pipe
            <select value={pipeTier} onChange={(e) => setPipeTier(Number(e.target.value))}>
              {pipeTiers.map((t) => (
                <option key={t.tier} value={t.tier}>
                  {t.name} ({t.rate} m³/min)
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="inline">
            Snap
            <select value={snap} onChange={(e) => setSnap(Number(e.target.value))}>
              {SNAP_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="lp-toolbar-group lp-floor">
          <button
            onClick={() => setFloor(floor - 1)}
            disabled={floor === 0}
            title="Floor below ([)"
            aria-label="Floor below"
          >
            ▼
          </button>
          <select aria-label="Floor" value={floor} onChange={(e) => setFloor(Number(e.target.value))}>
            {Array.from({ length: MAX_FLOOR + 1 }, (_, index) => (
              <option key={index} value={index}>
                Floor {index + 1}
                {floorCounts.get(index) ? ` (${floorCounts.get(index)})` : ""}
              </option>
            ))}
          </select>
          <button
            onClick={() => setFloor(floor + 1)}
            disabled={floor === MAX_FLOOR}
            title="Floor above (])"
            aria-label="Floor above"
          >
            ▲
          </button>
        </div>

        <div className="lp-toolbar-group">
          <button onClick={history.undo} disabled={!history.canUndo} title="Undo (Ctrl+Z)">
            Undo
          </button>
          <button onClick={history.redo} disabled={!history.canRedo} title="Redo (Ctrl+Y)">
            Redo
          </button>
          <button
            onClick={rotateSelected}
            disabled={!selectedIds.size && !tool.startsWith("place:")}
            title="Rotate (R)"
          >
            Rotate
          </button>
          <button onClick={deleteSelected} disabled={!selectedIds.size} title="Delete (Del)">
            Delete
          </button>
          {/* Wide screens have this in the Inspector instead. */}
          <button
            className="narrow-only"
            onClick={duplicate}
            disabled={!selectedIds.size}
            title="Duplicate (Ctrl+D)"
          >
            Duplicate
          </button>
          <button onClick={() => setFitRequest((n) => n + 1)} title="Fit view (F)">
            Fit
          </button>
        </div>

        <div className="lp-toolbar-group end">
          <button onClick={shareLink} title="Copy a link to this layout">
            Share link
          </button>
          <button onClick={exportPng} title="Download the current floor as a PNG image">
            Save image
          </button>
          <button onClick={exportJson} title="Download the layout as a file you can import later">
            Export
          </button>
          <button onClick={() => fileInputRef.current.click()} title="Load a layout file">
            Import
          </button>
          <button onClick={clearAll} className="danger">
            Clear
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              if (e.target.files[0]) importJson(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <aside className="lp-palette">
        {Object.entries(categories).map(([categoryId, category]) => (
          <div key={categoryId} className="lp-palette-group">
            <h3>{category.name}</h3>
            {Object.entries(layoutBuildings)
              .filter(([, def]) => def.category === categoryId)
              .map(([type, def]) => (
                <button
                  key={type}
                  className={tool === `place:${type}` ? "lp-palette-item active" : "lp-palette-item"}
                  onClick={() => setTool(`place:${type}`)}
                >
                  <Icon id={type} size={26} />
                  <span>{def.name}</span>
                  <span className="muted">
                    {def.size[0]}×{def.size[1]}
                  </span>
                </button>
              ))}
          </div>
        ))}
        <p className="muted">Sizes in meters (1 foundation = 8 m), from the game wiki.</p>
      </aside>

      <LayoutCanvas
        items={items}
        floor={floor}
        exportRef={exportRef}
        history={history}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        tool={tool}
        setTool={setTool}
        ghostRot={ghostRot}
        snap={snap}
        beltTier={beltTier}
        pipeTier={pipeTier}
        beltDraft={beltDraft}
        setBeltDraft={setBeltDraft}
        finishBelt={finishBelt}
        cursorRef={cursorRef}
        fitRequest={fitRequest}
      />

      <aside className="lp-sidebar">
        <section>
          <h3>Inspector</h3>
          {!selectedItems.length && <p className="muted">Nothing selected.</p>}

          {single?.kind === "building" && (
            <div className="inspector">
              <strong>{layoutBuildings[single.type].name}</strong>
              <span className="muted">
                {layoutBuildings[single.type].size.join(" × ")} m · rotated {single.rot}° ·{" "}
                at {formatNumber(single.x)}, {formatNumber(single.y)} · floor {floorOf(single) + 1}
              </span>
              <label>
                Label
                <input
                  value={single.label ?? ""}
                  placeholder="e.g. Screws"
                  onChange={(e) => updateItem(single.id, { label: e.target.value })}
                />
              </label>
            </div>
          )}

          {single?.kind === "label" && (
            <div className="inspector">
              <label>
                Text
                <input
                  autoFocus
                  value={single.text}
                  onChange={(e) => updateItem(single.id, { text: e.target.value })}
                />
              </label>
            </div>
          )}

          {single && isLine(single) && (
            <div className="inspector">
              <strong>{single.kind === "pipe" ? "Pipeline" : "Conveyor Belt"}</strong>
              <span className="muted">{formatNumber(beltLength(single.points))} m long</span>
            </div>
          )}

          {selectedPipes.length > 0 && (
            <label>
              Pipe tier
              <select
                value={selectedPipes[0].tier}
                onChange={(e) =>
                  replaceItems(selectedPipes.map((it) => ({ ...it, tier: Number(e.target.value) })))
                }
              >
                {pipeTiers.map((t) => (
                  <option key={t.tier} value={t.tier}>
                    {t.name} ({t.rate} m³/min)
                  </option>
                ))}
              </select>
            </label>
          )}

          {selectedBelts.length > 0 && (
            <label>
              Belt tier
              <select
                value={selectedBelts[0].tier}
                onChange={(e) =>
                  replaceItems(selectedBelts.map((it) => ({ ...it, tier: Number(e.target.value) })))
                }
              >
                {beltTiers.map((t) => (
                  <option key={t.tier} value={t.tier}>
                    {t.name} ({t.rate}/min)
                  </option>
                ))}
              </select>
            </label>
          )}

          {selectedItems.length > 1 && (
            <p className="muted">{selectedItems.length} items selected.</p>
          )}

          {selectedItems.length > 0 && (
            <div className="inspector-row">
              <button onClick={duplicate} title="Duplicate (Ctrl+D)">
                Duplicate
              </button>
              <button onClick={deleteSelected} title="Delete (Del)">
                Delete
              </button>
            </div>
          )}
          {selectedItems.length > 0 && (
            <div className="inspector-row">
              <button onClick={() => moveSelectionToFloor(-1)} disabled={floor === 0}>
                ▼ Floor down
              </button>
              <button onClick={() => moveSelectionToFloor(1)} disabled={floor === MAX_FLOOR}>
                ▲ Floor up
              </button>
            </div>
          )}
        </section>

        <section>
          <h3>Layout stats</h3>
          <dl className="stats">
            <dt>Power use</dt>
            <dd>{formatNumber(consumption)} MW</dd>
            {generation > 0 && (
              <>
                <dt>Generation</dt>
                <dd>{formatNumber(generation)} MW</dd>
              </>
            )}
            <dt>Belts</dt>
            <dd>{formatNumber(totalBelt)} m</dd>
            {totalPipe > 0 && (
              <>
                <dt>Pipes</dt>
                <dd>{formatNumber(totalPipe)} m</dd>
              </>
            )}
            {floorCounts.size > 1 && (
              <>
                <dt>Floors used</dt>
                <dd>{floorCounts.size}</dd>
              </>
            )}
            {area && (
              <>
                <dt>Footprint</dt>
                <dd>
                  {Math.ceil(area.w / FOUNDATION)} × {Math.ceil(area.h / FOUNDATION)} foundations
                </dd>
              </>
            )}
          </dl>
          {[...counts].map(([type, count]) => (
            <div key={type} className="stat-row">
              <span>{layoutBuildings[type].name}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </section>

        <section>
          <h3>Shortcuts</h3>
          <dl className="shortcuts">
            {SHORTCUTS.map(([keys, action]) => (
              <div key={keys}>
                <dt>{keys}</dt>
                <dd>{action}</dd>
              </div>
            ))}
          </dl>
        </section>
      </aside>

      {notice && <div className="toast">{notice}</div>}
    </main>
  );
}
