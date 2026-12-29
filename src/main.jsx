import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles/main.css";
import { navigationTarget } from "./seo/routes.js";

// Route views manage scroll before paint, including browser back/forward.
if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

const base = import.meta.env.BASE_URL;
const initialTarget = navigationTarget(window.location, base);
if (initialTarget) window.history.replaceState(window.history.state, "", initialTarget);


// يعالج الروابط القديمة داخل التبويب
window.addEventListener("hashchange", () => {
  const target = navigationTarget(window.location, base);
  if (target) window.location.replace(target);
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={base}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
