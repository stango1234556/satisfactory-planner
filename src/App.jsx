import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import CalculatorPage from "./pages/CalculatorPage";
import LayoutPlannerPage from "./pages/LayoutPlannerPage";
import HomePage from "./pages/HomePage";
import "./styles.css";

export default function App() {
  return (
    <BrowserRouter>
      <nav className="nav">
        <Link to="/">Satisfactory Planner</Link>
        <Link to="/calculator">Calculator</Link>
        <Link to="/layout">Layout Planner</Link>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/layout" element={<LayoutPlannerPage />} />
      </Routes>
    </BrowserRouter>
  );
}