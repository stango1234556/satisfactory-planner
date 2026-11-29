import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

// A page refresh starts everything fresh. The calculator plan (?plan=) and
// shared layouts (#layout=) live in the address, so drop them on a reload —
// but not when a share link is opened normally. Older versions of the site
// saved work in localStorage; clear that too.
const navigation = performance.getEntriesByType?.("navigation")?.[0];
if (navigation?.type === "reload") {
  window.history.replaceState(null, "", window.location.pathname);
}
try {
  localStorage.removeItem("sp-calculator");
  localStorage.removeItem("sp-layout");
} catch {
  // Storage blocked; nothing was saved there anyway.
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
