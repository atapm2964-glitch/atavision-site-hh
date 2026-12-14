import "./fonts.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import LegacyApp from "./LegacyApp";
import ErrorBoundary from "./components/ErrorBoundary";

const appRoot = createRoot(document.getElementById("root")!);
window.setTimeout(() => {
  appRoot.render(
    <StrictMode>
      <ErrorBoundary><LegacyApp /></ErrorBoundary>
    </StrictMode>
  );
}, 1000);
