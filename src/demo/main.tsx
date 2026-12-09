import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./site.css";
import { Site } from "./Site";

try {
  const saved = localStorage.getItem("chispa-tema");
  const dark = saved ? saved === "oscuro" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
} catch {
  /* sin almacenamiento: tema claro */
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Site />
  </StrictMode>,
);
