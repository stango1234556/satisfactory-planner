import { items } from "../data/gameData";
import { formatItemRate, formatNumber, formatPercent } from "../utils/format";
import Icon from "./Icon";

const itemName = (itemId) => items[itemId]?.name ?? itemId;
const isFullClock = (clock) => Math.abs(clock - 1) < 1e-6;

function Amount({ itemId, rate }) {
  return (
    <span className="chain-amount">
      <Icon id={itemId} size={18} />
      {formatItemRate(rate, itemId)} {itemName(itemId)}
    </span>
  );
}

/**
 * The production chain as a readable list, raw resources first and final
 * products last. Easier than the graph on small screens.
 */
export default function ChainList({ plan }) {
  const names = new Map([
    ...plan.nodes.map((node) => [node.id, node.recipeName]),
    ...plan.rawInputs.map((input) => [input.id, `${input.extractorName} (${itemName(input.itemId)})`]),
  ]);
  const destination = (id) =>
    id.startsWith("output:") ? "final output" : id.startsWith("excess:") ? "leftover" : names.get(id) ?? id;

  // Deepest first = raw resources at the top, final products at the bottom.
  const steps = [
    ...plan.rawInputs.map((input) => ({ ...input, kind: "extract", outputs: [{ itemId: input.itemId, rate: input.rate }] })),
    ...plan.nodes.map((node) => ({ ...node, kind: "make" })),
  ].sort((a, b) => b.depth - a.depth);

  return (
    <div className="chain-list">
      <ol>
        {steps.map((step) => {
          const sends = plan.flows.filter((flow) => flow.from === step.id);
          return (
            <li key={step.id} className={`chain-step ${step.kind}`}>
              <Icon id={step.itemId} size={40} />
              <div className="chain-body">
                <div className="chain-head">
                  <strong>
                    {step.built > 0 && `${step.built}× `}
                    {step.kind === "extract"
                      ? step.extractorId === "collected"
                        ? `Collected (${step.extractorName})`
                        : step.extractorName
                      : step.buildingName}
                  </strong>
                  {step.built > 0 && !isFullClock(step.clock) && (
                    <span className="flow-clock">{formatPercent(step.clock)}</span>
                  )}
                  {step.generator && <span className="power-ok">+{formatNumber(step.generatedMw)} MW</span>}
                  {step.amplified && <span className="flow-sloop">2× sloop</span>}
                  {step.alt && <span className="alt-badge">ALT</span>}
                </div>
                <div className="chain-makes">
                  {step.kind === "make" && <span className="chain-recipe">{step.recipeName}:</span>}
                  {step.outputs.map((output) => (
                    <Amount key={output.itemId} {...output} />
                  ))}
                </div>
                {step.kind === "make" && (
                  <div className="chain-row">
                    <span className="chain-label">Uses</span>
                    {step.inputs.map((input) => (
                      <Amount key={input.itemId} {...input} />
                    ))}
                  </div>
                )}
                <div className="chain-row" hidden={sends.length === 0}>
                  <span className="chain-label">Sends</span>
                  <span className="chain-sends">
                    {sends
                      .map((flow) => `${formatItemRate(flow.rate, flow.itemId)} to ${destination(flow.to)}`)
                      .join(" · ")}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="chain-final">
        <span className="chain-label">Final output</span>
        {plan.targets.map((target) => (
          <Amount key={target.itemId} {...target} />
        ))}
      </div>
      {plan.excess.length > 0 && (
        <div className="chain-final leftover">
          <span className="chain-label">Leftover</span>
          {plan.excess.map((entry) => (
            <Amount key={entry.itemId} {...entry} />
          ))}
        </div>
      )}
    </div>
  );
}
