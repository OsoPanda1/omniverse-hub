import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";

/* Design System Global (tokens, Tailwind, XR styles) */
import "./index.css";
/* Shell de aplicación (layout raíz, compatibilidad mínima) */
import "./App.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
