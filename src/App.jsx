import { BrowserRouter, Link, NavLink, Route, Routes } from "react-router-dom";
import CalculatorPage from "./pages/CalculatorPage";
import LayoutPlannerPage from "./pages/LayoutPlannerPage";
import HomePage from "./pages/HomePage";
import "./styles.css";

export default function App() {
  return (
    <BrowserRouter>
      <nav className="nav">
        <Link to="/">
          Satisfactory<span className="hide-sm"> Planner</span>
        </Link>
        <NavLink to="/calculator">Calculator</NavLink>
        <NavLink to="/layout">
          Layout<span className="hide-sm"> Planner</span>
        </NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/layout" element={<LayoutPlannerPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
