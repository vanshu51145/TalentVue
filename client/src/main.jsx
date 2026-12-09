import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { DisplaySettingsProvider } from "./components/DisplaySettings";
import "./index.css";

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>
    <DisplaySettingsProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </DisplaySettingsProvider>
  </StrictMode>
);