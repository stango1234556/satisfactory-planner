import { items } from "../data/sampleData";

function formatNumber(value) {
  return Number(value.toFixed(2));
}

export default function ProductionSummary({ plan }) {
  return (
    <section className="panel">
      <h2>Production Summary</h2>

      <div className="summary-grid">
        <div>
          <span className="label">Target</span>
          <strong>
            {formatNumber(plan.targetRate)}/min{" "}
            {items[plan.targetItemId]?.name}
          </strong>
        </div>

        <div>
          <span className="label">Total Power</span>
          <strong>{formatNumber(plan.totalPowerMw)} MW</strong>
        </div>
      </div>

      <h3>Machines</h3>
      <div className="card-list">
        {plan.nodes.map((node) => (
          <article key={node.id} className="machine-card">
            <h4>{node.recipeName}</h4>
            <p>{node.buildingName}</p>
            <p>
              Machines: <strong>{formatNumber(node.machineCount)}</strong>
            </p>
            <p>
              Power: <strong>{formatNumber(node.powerMw)} MW</strong>
            </p>
          </article>
        ))}
      </div>

      <h3>Raw Inputs</h3>
      <ul>
        {plan.rawInputs.map((input) => (
          <li key={input.itemId}>
            {items[input.itemId]?.name}: {formatNumber(input.rate)}/min
          </li>
        ))}
      </ul>
    </section>
  );
}