import { useState } from "react";
import { isFluid, items } from "../data/gameData";
import { formatItemRate, formatNumber, formatPercent } from "../utils/format";
import ChainList from "./ChainList";
import Icon from "./Icon";
import ProductionGraph from "./ProductionGraph";

const itemName = (itemId) => items[itemId]?.name ?? itemId;

// Icon + name, for table cells.
function Named({ id, children }) {
  return (
    <span className="named">
      <Icon id={id} size={22} />
      <span>{children}</span>
    </span>
  );
}

// Phones get the list view first; the graph is hard to read that small.
const prefersList = () =>
  typeof window !== "undefined" && window.matchMedia?.("(max-width: 700px)").matches;

const TABS = [
  { id: "graph", label: "Chain" },
  { id: "production", label: "Production" },
  { id: "items", label: "Items" },
  { id: "resources", label: "Resources" },
  { id: "build", label: "Build cost" },
];

const listRates = (entries) =>
  entries.map((entry) => `${formatItemRate(entry.rate, entry.itemId)} ${itemName(entry.itemId)}`).join(", ");

function Clock({ value }) {
  return <span className={value > 1 ? "overclock" : undefined}>{formatPercent(value)}</span>;
}

// "Mk.3 belt", or "2× Mk.6 belt" in warning colours when one isn't enough.
function Transport({ row }) {
  if (row.lanes > 1) {
    return (
      <span className="transport-warn" title={`More than one ${row.kind} at your best tier (${row.limit}/min each)`}>
        {row.lanes}× {row.kind}s
      </span>
    );
  }
  return <span className="muted">{row.minimumTier} {row.kind}</span>;
}

function ProductionTable({ plan, onToggleSloop }) {
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Recipe</th>
              <th>Building</th>
              <th className="num">Count</th>
              <th className="num">Clock</th>
              <th>Output</th>
              <th>Inputs</th>
              <th className="num">Power</th>
              <th title="Somersloops: fill every slot for 2× output and 4× power">Sloops</th>
            </tr>
          </thead>
          <tbody>
            {plan.nodes.map((node) => (
              <tr key={node.id}>
                <td>
                  <Named id={node.itemId}>
                    {node.recipeName}
                    {node.alt && <span className="alt-badge">ALT</span>}
                  </Named>
                </td>
                <td>
                  <Named id={node.buildingId}>{node.buildingName}</Named>
                </td>
                <td className="num">
                  <strong>{node.built}</strong>
                  <span className="muted"> ({formatNumber(node.machineCount)})</span>
                </td>
                <td className="num">
                  <Clock value={node.clock} />
                </td>
                <td className="wrap">{listRates(node.outputs)}</td>
                <td className="wrap">{listRates(node.inputs)}</td>
                <td className="num">
                  {node.generator ? (
                    <span className="power-ok">+{formatNumber(node.generatedMw)} MW</span>
                  ) : (
                    `${formatNumber(node.powerMw)} MW`
                  )}
                </td>
                <td>
                  {node.sloopSlots > 0 ? (
                    <label className="sloop-toggle" title={`Fill all ${node.sloopSlots} slot(s): 2× output, 4× power`}>
                      <input type="checkbox" checked={node.amplified} onChange={() => onToggleSloop(node.recipeId)} />
                      {node.amplified ? `${node.sloops} used` : "Amplify"}
                    </label>
                  ) : (
                    <span className="muted" title="This building has no Somersloop slots">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        Amplify fills every Somersloop slot in that recipe&apos;s machines: output doubles and
        power use is multiplied by 4.
      </p>
    </>
  );
}

function ItemsTable({ plan }) {
  return (
    <>
      {plan.overloadedFlows > 0 && (
        <div className="notice warn">
          {plan.overloadedFlows} connection{plan.overloadedFlows === 1 ? "" : "s"} carry more than
          one belt or pipe at your best tier. Split them across several lines, or raise the tier in
          Settings.
        </div>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th className="num">Total</th>
              <th>Carry with</th>
              <th>Goes to</th>
            </tr>
          </thead>
          <tbody>
            {plan.itemRows.map((row) => (
              <tr key={row.itemId}>
                <td>
                  <Named id={row.itemId}>
                    {itemName(row.itemId)}
                    {row.raw && <span className="raw-badge">RAW</span>}
                  </Named>
                </td>
                <td className="num">{formatItemRate(row.produced, row.itemId)}</td>
                <td>
                  <Transport row={row} />
                </td>
                <td className="wrap">
                  {row.uses.map((use) => `${use.name} (${formatItemRate(use.rate, row.itemId)})`).join(", ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ResourcesTable({ plan }) {
  const maxMode = plan.mode === "max";
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Resource</th>
              <th className="num">Rate</th>
              {maxMode && <th className="num">Of available</th>}
              <th>Extractor</th>
              <th className="num">Count</th>
              <th className="num">Clock</th>
              <th className="num">Power</th>
            </tr>
          </thead>
          <tbody>
            {plan.rawInputs.map((input) => (
              <tr key={input.id}>
                <td>
                  <Named id={input.itemId}>{itemName(input.itemId)}</Named>
                </td>
                <td className="num">{formatItemRate(input.rate, input.itemId)}</td>
                {maxMode && (
                  <td className="num">
                    {input.limit === null ? (
                      <span className="muted">unlimited</span>
                    ) : (
                      <span className={input.rate >= input.limit * 0.999 ? "overclock" : undefined}>
                        {formatPercent(input.rate / input.limit)} of {formatNumber(input.limit)}
                      </span>
                    )}
                  </td>
                )}
                <td>
                  {input.extractorId === "collected" ? (
                    <span className="muted">Collected · {input.extractorName}</span>
                  ) : (
                    <Named id={input.extractorId}>{input.extractorName}</Named>
                  )}
                </td>
                <td className="num">
                  {input.extractorId === "collected" ? (
                    <span className="muted">—</span>
                  ) : (
                    <>
                      <strong>{input.built}</strong>
                      <span className="muted"> ({formatNumber(input.machineCount)})</span>
                    </>
                  )}
                </td>
                <td className="num">
                  {input.extractorId === "collected" ? <span className="muted">—</span> : <Clock value={input.clock} />}
                </td>
                <td className="num">{formatNumber(input.powerMw)} MW</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        Counts assume one extractor per node at the selected purity. Water Extractors can go on any
        water and ignore purity. Nitrogen also needs a Resource Well Pressurizer (150 MW) on each
        well, which isn&apos;t included here.
      </p>
    </>
  );
}

function BuildCost({ plan }) {
  return (
    <>
      <h3>Buildings</h3>
      <div className="chip-list">
        {plan.buildingTotals.map((building) => (
          <span key={building.id} className="chip">
            <Icon id={building.id} size={22} />
            <strong>{building.count}</strong> {building.name}
          </span>
        ))}
      </div>
      <h3>Materials</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {plan.buildCost.map((cost) => (
              <tr key={cost.itemId}>
                <td>
                  <Named id={cost.itemId}>{itemName(cost.itemId)}</Named>
                </td>
                <td className="num">{formatNumber(cost.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        Production buildings only; extractors, belts, pipes, power and foundations are not included.
      </p>
    </>
  );
}

export default function PlanResults({ plan, onToggleSloop }) {
  const [tab, setTab] = useState("graph");
  const [chainView, setChainView] = useState(() => (prefersList() ? "list" : "graph"));
  const buildingCount = plan.buildingTotals.reduce((sum, b) => sum + b.count, 0);
  const extractorCount = plan.rawInputs.reduce((sum, input) => sum + input.built, 0);
  const solidRaw = plan.rawInputs.filter((input) => !isFluid(input.itemId));
  const fluidRaw = plan.rawInputs.filter((input) => isFluid(input.itemId));
  const total = (list) => list.reduce((sum, input) => sum + input.rate, 0);
  const limiting = plan.rawInputs.filter((input) => input.limit !== null && input.rate >= input.limit * 0.999);

  return (
    <section className="results">
      <div className="summary-grid">
        <div>
          <span className="label">Total Power</span>
          <strong>{formatNumber(plan.totalPowerMw, 1)} MW</strong>
          {plan.generators.length > 0 ? (
            <span className="muted named power-ok">
              <Icon id={plan.generators[0].buildingId} size={16} />
              {formatNumber(plan.generatedMw, 1)} MW from{" "}
              {plan.generators.map((g) => `${g.built}× ${g.buildingName}`).join(", ")}
            </span>
          ) : (
            <span className="muted">
              {formatNumber(plan.factoryPowerMw, 1)} factory + {formatNumber(plan.extractionPowerMw, 1)} extraction
            </span>
          )}
        </div>
        <div>
          <span className="label">Buildings</span>
          <strong>{buildingCount}</strong>
          <span className="muted">+ {extractorCount} extractors</span>
        </div>
        <div>
          <span className="label">Raw Resources</span>
          <strong>{formatNumber(total(solidRaw))}/min</strong>
          <span className="muted">
            {fluidRaw.length > 0 && `+ ${formatNumber(total(fluidRaw))} m³/min fluids · `}
            {plan.rawInputs.length} {plan.rawInputs.length === 1 ? "type" : "types"}
          </span>
        </div>
        <div>
          <span className="label">Power Shards</span>
          <strong className="named">
            <Icon id="powerShard" size={24} />
            {plan.powerShards}
          </strong>
          <span className="muted named">
            <Icon id="somersloop" size={16} />
            {plan.somersloops} Somersloop{plan.somersloops === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {plan.mode === "max" && (
        <div className="notice best">
          <strong>Best possible:</strong> {listRates(plan.targets)}.{" "}
          {limiting.length > 0 && (
            <span className="muted">Limited by {limiting.map((input) => itemName(input.itemId)).join(", ")}.</span>
          )}
        </div>
      )}

      {plan.excess.length > 0 && (
        <div className="notice">
          <strong>Leftover:</strong>{" "}
          {plan.excess.map((entry) => `${formatItemRate(entry.rate, entry.itemId)} ${itemName(entry.itemId)}`).join(", ")}
          .{" "}
          <span className="muted">
            Sink or store it, or add a product that uses it (e.g. Petroleum Coke) and it&apos;ll be used up first.
          </span>
        </div>
      )}

      <div className="panel">
        <div className="tabs" role="tablist">
          {TABS.map((entry) => (
            <button
              key={entry.id}
              role="tab"
              aria-selected={tab === entry.id}
              className={tab === entry.id ? "tab active" : "tab"}
              onClick={() => setTab(entry.id)}
            >
              {entry.label}
              {entry.id === "items" && plan.overloadedFlows > 0 && <span className="tab-dot" />}
            </button>
          ))}
        </div>

        {tab === "graph" && (
          <>
            <div className="view-switch" role="radiogroup" aria-label="Chain view">
              {[
                ["graph", "Graph"],
                ["list", "List"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  role="radio"
                  aria-checked={chainView === id}
                  className={chainView === id ? "active" : undefined}
                  onClick={() => setChainView(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            {chainView === "graph" ? <ProductionGraph plan={plan} /> : <ChainList plan={plan} />}
          </>
        )}
        {tab === "production" && <ProductionTable plan={plan} onToggleSloop={onToggleSloop} />}
        {tab === "items" && <ItemsTable plan={plan} />}
        {tab === "resources" && <ResourcesTable plan={plan} />}
        {tab === "build" && <BuildCost plan={plan} />}
      </div>
    </section>
  );
}
