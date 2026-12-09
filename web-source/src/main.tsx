import "./fonts.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
const constrainedDevice = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
  || (deviceMemory !== undefined && deviceMemory <= 4);
if (constrainedDevice) document.documentElement.classList.add("performance-lite");
import ErrorBoundary from "./components/ErrorBoundary";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
