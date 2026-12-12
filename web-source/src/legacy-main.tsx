import "./fonts.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import LegacyApp from "./LegacyApp";
import ErrorBoundary from "./components/ErrorBoundary";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary><LegacyApp /></ErrorBoundary>
  </StrictMode>
);
