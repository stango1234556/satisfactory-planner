import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Factory planning made simple</p>
        <h1>Satisfactory Planner</h1>
        <p>
          Calculate production chains, visualize machine layouts, and plan your
          factory before building it in-game.
        </p>
      </section>

      <section className="home-links">
        <Link to="/calculator" className="panel">
          <h2>Production Calculator →</h2>
          <p className="muted">
            Plan several products at once, including oil and fluid chains with
            byproducts. Choose alternate recipes, overclock, add Somersloops, and see
            machines, resources, belts, power and build costs.
          </p>
        </Link>
        <Link to="/layout" className="panel">
          <h2>Layout Planner →</h2>
          <p className="muted">
            Sketch your factory on a foundation grid with true-to-scale
            buildings and belts, or import a plan from the calculator.
          </p>
        </Link>
      </section>
    </main>
  );
}
