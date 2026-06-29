import { useMemo, useState } from "react";
import { items } from "../data/sampleData";
import { calculateProductionPlan } from "../logic/calculateProductionPlan";
import ProductionSummary from "../components/ProductionSummary";
import ProductionGraph from "../components/ProductionGraph";

export default function CalculatorPage() {
  const [targetItemId, setTargetItemId] = useState("reinforcedIronPlate");
  const [targetRate, setTargetRate] = useState(10);

  const plan = useMemo(() => {
    return calculateProductionPlan(targetItemId, targetRate);
  }, [targetItemId, targetRate]);

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Satisfactory Planner</p>
        <h1>Production Calculator</h1>
        <p>
          Choose an output item and target rate to calculate the machines,
          ingredients, and power required.
        </p>
      </section>

      <section className="panel controls">
        <label>
          Output Item
          <select
            value={targetItemId}
            onChange={(event) => setTargetItemId(event.target.value)}
          >
            {Object.values(items).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Target Rate / min
          <input
            type="number"
            min="1"
            value={targetRate}
            onChange={(event) => setTargetRate(event.target.value)}
          />
        </label>
      </section>

      <ProductionGraph plan={plan} />
      <ProductionSummary plan={plan} />
    </main>
  );
}