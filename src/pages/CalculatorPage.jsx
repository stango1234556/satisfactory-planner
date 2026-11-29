import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  beltTiers,
  craftableItems,
  defaultRecipeFor,
  items,
  miners,
  pipeTiers,
  purities,
  recipes,
  recipesForItem,
} from "../data/gameData";
import { calculateProductionPlan } from "../logic/calculateProductionPlan";
import PlanResults from "../components/PlanResults";
import {
  decodeState,
  encodeState,
  formatItemRate,
  formatNumber,
  readStorage,
  writeStorage,
} from "../utils/format";

const STORAGE_KEY = "sp-calculator";

const DEFAULT_STATE = {
  targets: [{ itemId: "reinforcedIronPlate", rate: "10" }],
  recipes: {},
  miner: "mk1",
  purity: "normal",
  clock: 1,
  sloops: {},
  belt: 6,
  pipe: 2,
  mode: "rates",
  resources: [],
  freeWater: true,
};

const CLOCK_OPTIONS = [1, 1.5, 2, 2.5];
const rawItems = Object.values(items).filter((entry) => entry.raw);

// Keeps only { key: value } pairs that pass `valid` (URL data is untrusted).
function cleanMap(value, valid) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).filter(([key, entry]) => valid(key, entry)));
}

function normalizeState(raw) {
  if (!raw || !Array.isArray(raw.targets)) return DEFAULT_STATE;
  const tier = (value, tiers, fallback) =>
    tiers.some((entry) => entry.tier === value) ? value : fallback;
  return {
    targets: raw.targets
      .filter((target) => craftableItems.some((entry) => entry.id === target?.itemId))
      .map((target) => ({ itemId: target.itemId, rate: String(target.rate ?? "") })),
    recipes: cleanMap(raw.recipes, (itemId, recipeId) => Boolean(items[itemId] && recipes[recipeId])),
    miner: miners[raw.miner] ? raw.miner : DEFAULT_STATE.miner,
    purity: purities[raw.purity] ? raw.purity : DEFAULT_STATE.purity,
    clock: CLOCK_OPTIONS.includes(raw.clock) ? raw.clock : 1,
    sloops: cleanMap(raw.sloops, (recipeId, on) => Boolean(recipes[recipeId]) && on === true),
    belt: tier(raw.belt, beltTiers, DEFAULT_STATE.belt),
    pipe: tier(raw.pipe, pipeTiers, DEFAULT_STATE.pipe),
    mode: raw.mode === "max" ? "max" : "rates",
    resources: Array.isArray(raw.resources)
      ? raw.resources
          .filter((entry) => items[entry?.itemId]?.raw)
          .map((entry) => ({ itemId: entry.itemId, rate: String(entry.rate ?? "") }))
      : [],
    freeWater: raw.freeWater !== false,
  };
}

function describeRecipe(recipe) {
  const list = (entries) =>
    entries
      .map((entry) => `${formatItemRate(entry.rate, entry.itemId).replace("/min", "")} ${items[entry.itemId]?.name}`)
      .join(" + ");
  return `${list(recipe.inputs)} → ${list(recipe.outputs)} per min`;
}

function recipeLabel(option, itemId) {
  if (option === defaultRecipeFor(itemId)) return `${option.name} (default)`;
  return option.alt ? `Alt: ${option.name}` : option.name;
}

export default function CalculatorPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);

  // The plan lives in the URL (?plan=...) so it can be shared; the last plan
  // is also kept in localStorage so returning to the page restores it.
  const urlPlan = searchParams.get("plan");
  const state = useMemo(
    () => normalizeState(urlPlan ? decodeState(urlPlan) : readStorage(STORAGE_KEY)),
    [urlPlan]
  );

  useEffect(() => writeStorage(STORAGE_KEY, state), [state]);

  // Updates build on the latest state, even when several happen before the
  // URL change re-renders the page (otherwise later edits overwrite earlier ones).
  const latestRef = useRef(state);
  useEffect(() => {
    latestRef.current = state;
  }, [state]);
  const setState = (updater) => {
    const next = typeof updater === "function" ? updater(latestRef.current) : updater;
    latestRef.current = next;
    setSearchParams({ plan: encodeState(next) }, { replace: true });
  };

  const updateTarget = (index, patch) =>
    setState((s) => ({
      ...s,
      targets: s.targets.map((target, i) => (i === index ? { ...target, ...patch } : target)),
    }));

  const plan = useMemo(
    () =>
      calculateProductionPlan({
        targets: state.targets,
        recipeChoices: state.recipes,
        minerId: state.miner,
        purityId: state.purity,
        maxClock: state.clock,
        sloops: state.sloops,
        beltTier: state.belt,
        pipeTier: state.pipe,
        mode: state.mode,
        resourceLimits: Object.fromEntries(
          state.resources.map((entry) => [entry.itemId, Number(entry.rate) || 0])
        ),
        freeWater: state.freeWater,
      }),
    [state]
  );
  const maxMode = state.mode === "max";

  // Switching to max mode with no resources listed starts from what the
  // current plan uses, so there's something sensible to edit.
  const setMode = (mode) =>
    setState((s) => {
      if (mode === "max" && s.resources.length === 0 && !plan.error) {
        const resources = plan.rawInputs
          .filter((input) => !(input.itemId === "water" && s.freeWater))
          .map((input) => ({ itemId: input.itemId, rate: String(Math.ceil(input.rate)) }));
        return { ...s, mode, resources };
      }
      return { ...s, mode };
    });

  const updateResource = (index, patch) =>
    setState((s) => ({
      ...s,
      resources: s.resources.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    }));

  const hasResults = !plan.error && plan.targets.length > 0;

  // Items in the current chain that have other recipes to choose from.
  // While there's an error, keep showing the choices so it can be fixed.
  const [lastChain, setLastChain] = useState([]);
  if (plan.chainItems && plan.chainItems !== lastChain) setLastChain(plan.chainItems);
  const chain = plan.chainItems ?? lastChain;
  const recipeChoices = chain
    .map(({ itemId, recipeId }) => ({
      itemId,
      recipeId: state.recipes[itemId] ?? recipeId,
      options: recipesForItem(itemId),
    }))
    .filter(({ options }) => options.length > 1);
  const altCount = Object.keys(state.recipes).length;

  const toggleSloop = (recipeId) =>
    setState((s) => {
      const next = { ...s.sloops };
      if (next[recipeId]) delete next[recipeId];
      else next[recipeId] = true;
      return { ...s, sloops: next };
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy this link:", window.location.href);
    }
  };

  const sendToLayout = () => {
    navigate("/layout", {
      state: {
        importPlan: plan.nodes.map((node) => ({
          buildingId: node.buildingId,
          count: node.built,
          label: `${node.recipeName} @ ${formatNumber(node.clock * 100)}%`,
        })),
      },
    });
  };

  return (
    <main className="page">
      <section className="hero compact">
        <p className="eyebrow">Satisfactory Planner</p>
        <h1>Production Calculator</h1>
      </section>

      <div className="calc-layout">
        <aside className="calc-sidebar">
          <section className="panel">
            <div className="mode-switch" role="radiogroup" aria-label="Planning mode">
              <button
                role="radio"
                aria-checked={!maxMode}
                className={!maxMode ? "active" : undefined}
                onClick={() => setMode("rates")}
              >
                Exact rates
              </button>
              <button
                role="radio"
                aria-checked={maxMode}
                className={maxMode ? "active" : undefined}
                onClick={() => setMode("max")}
              >
                Max from resources
              </button>
            </div>
            <h2>Products</h2>
            <div className="target-list">
              {state.targets.map((target, index) => {
                const rate = Number(target.rate);
                const invalid = target.rate === "" || !(rate > 0);
                return (
                  <div className="target-row" key={index}>
                    <select
                      aria-label="Product"
                      value={target.itemId}
                      onChange={(event) => updateTarget(index, { itemId: event.target.value })}
                    >
                      {craftableItems.map((entry) => (
                        <option key={entry.id} value={entry.id}>
                          {entry.name}
                        </option>
                      ))}
                    </select>
                    <input
                      aria-label={maxMode ? "Ratio" : "Rate per minute"}
                      title={maxMode ? "Ratio" : "Rate per minute"}
                      type="number"
                      min="0"
                      step="any"
                      value={target.rate}
                      aria-invalid={invalid}
                      onChange={(event) => updateTarget(index, { rate: event.target.value })}
                    />
                    <button
                      className="icon-button"
                      title="Remove product"
                      onClick={() =>
                        setState((s) => ({ ...s, targets: s.targets.filter((_, i) => i !== index) }))
                      }
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              className="button secondary"
              onClick={() =>
                setState((s) => ({ ...s, targets: [...s.targets, { itemId: "ironPlate", rate: "30" }] }))
              }
            >
              + Add product
            </button>
            <p className="muted">
              {maxMode
                ? "Numbers are a ratio: products are made in this proportion, as much as your resources allow."
                : "Rates are items per minute."}
            </p>
          </section>

          {maxMode && (
            <section className="panel">
              <h2>Available resources</h2>
              <div className="target-list">
                {state.resources.map((entry, index) => {
                  const invalid = entry.rate === "" || !(Number(entry.rate) >= 0);
                  return (
                    <div className="target-row" key={index}>
                      <select
                        aria-label="Resource"
                        value={entry.itemId}
                        onChange={(event) => updateResource(index, { itemId: event.target.value })}
                      >
                        {rawItems.map((raw) => (
                          <option key={raw.id} value={raw.id}>
                            {raw.name}
                          </option>
                        ))}
                      </select>
                      <input
                        aria-label="Available per minute"
                        title={entry.itemId && items[entry.itemId].fluid ? "m³ per minute" : "Per minute"}
                        type="number"
                        min="0"
                        step="any"
                        value={entry.rate}
                        aria-invalid={invalid}
                        onChange={(event) => updateResource(index, { rate: event.target.value })}
                      />
                      <button
                        className="icon-button"
                        title="Remove resource"
                        onClick={() =>
                          setState((s) => ({ ...s, resources: s.resources.filter((_, i) => i !== index) }))
                        }
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
              <button
                className="button secondary"
                onClick={() =>
                  setState((s) => {
                    const unused = rawItems.find((raw) => !s.resources.some((entry) => entry.itemId === raw.id));
                    return { ...s, resources: [...s.resources, { itemId: (unused ?? rawItems[0]).id, rate: "120" }] };
                  })
                }
              >
                + Add resource
              </button>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={state.freeWater}
                  onChange={(event) => setState((s) => ({ ...s, freeWater: event.target.checked }))}
                />
                Unlimited water
              </label>
              <p className="muted">
                Per minute (fluids in m³/min). Tip: a pure node with a Miner Mk.3 at 100% gives 480/min;
                add up the nodes you have.
              </p>
            </section>
          )}

          <section className="panel settings">
            <h2>Settings</h2>
            <label>
              Miner (ores)
              <select
                value={state.miner}
                onChange={(event) => setState((s) => ({ ...s, miner: event.target.value }))}
              >
                {Object.values(miners).map((miner) => (
                  <option key={miner.id} value={miner.id}>
                    {miner.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Node purity (ores and oil)
              <select
                value={state.purity}
                onChange={(event) => setState((s) => ({ ...s, purity: event.target.value }))}
              >
                {Object.values(purities).map((purity) => (
                  <option key={purity.id} value={purity.id}>
                    {purity.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Max clock speed
              <select
                value={state.clock}
                onChange={(event) => setState((s) => ({ ...s, clock: Number(event.target.value) }))}
              >
                {CLOCK_OPTIONS.map((clock) => (
                  <option key={clock} value={clock}>
                    {clock * 100}%{clock > 1 ? ` (${(clock - 1) / 0.5} shards each)` : ""}
                  </option>
                ))}
              </select>
            </label>
            <div className="settings-pair">
              <label>
                Best belt
                <select
                  value={state.belt}
                  onChange={(event) => setState((s) => ({ ...s, belt: Number(event.target.value) }))}
                >
                  {beltTiers.map((tier) => (
                    <option key={tier.tier} value={tier.tier}>
                      {tier.name} · {tier.rate}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Best pipe
                <select
                  value={state.pipe}
                  onChange={(event) => setState((s) => ({ ...s, pipe: Number(event.target.value) }))}
                >
                  {pipeTiers.map((tier) => (
                    <option key={tier.tier} value={tier.tier}>
                      {tier.name} · {tier.rate} m³
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Recipes</h2>
              {altCount > 0 && (
                <button
                  className="link-button"
                  onClick={() => setState((s) => ({ ...s, recipes: {} }))}
                >
                  Reset
                </button>
              )}
            </div>
            {recipeChoices.length === 0 && (
              <p className="muted">No alternate recipes available for this chain.</p>
            )}
            {recipeChoices.map(({ itemId, recipeId, options }) => (
              <label key={itemId} className="recipe-choice">
                {items[itemId].name}
                <select
                  value={recipeId}
                  onChange={(event) =>
                    setState((s) => {
                      const next = { ...s.recipes };
                      if (recipes[event.target.value] === defaultRecipeFor(itemId)) delete next[itemId];
                      else next[itemId] = event.target.value;
                      return { ...s, recipes: next };
                    })
                  }
                >
                  {options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {recipeLabel(option, itemId)}
                    </option>
                  ))}
                </select>
                <span className="muted">{describeRecipe(recipes[recipeId])}</span>
              </label>
            ))}
          </section>
        </aside>

        <div className="calc-main">
          <div className="action-bar">
            <button className="button secondary" onClick={copyLink}>
              {copied ? "Link copied ✓" : "Copy share link"}
            </button>
            <button className="button" onClick={sendToLayout} disabled={!hasResults}>
              Send to Layout Planner →
            </button>
          </div>

          {plan.error && <div className="panel error">{plan.error}</div>}
          {!plan.error && !hasResults && (
            <div className="panel">
              <p className="muted">Add a product with a rate greater than 0.</p>
            </div>
          )}
          {hasResults && <PlanResults plan={plan} onToggleSloop={toggleSloop} />}
        </div>
      </div>
    </main>
  );
}
