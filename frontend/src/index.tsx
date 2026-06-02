import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./assets/css/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <h1>Quiz Builder</h1>
  </StrictMode>,
);
