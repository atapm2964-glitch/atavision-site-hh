import "./fonts.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./multipage.css";
import "./doomsday.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";

const deviceCapabilities = navigator as Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
const constrainedDevice = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
  || (deviceCapabilities.deviceMemory !== undefined && deviceCapabilities.deviceMemory <= 4)
  || deviceCapabilities.connection?.saveData === true;
if (constrainedDevice) document.documentElement.classList.add("performance-lite");

const appRoot = createRoot(document.getElementById("root")!);
appRoot.render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
