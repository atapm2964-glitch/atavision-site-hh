import "./fonts.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./multipage.css";
import "./doomsday.css";
import App from "./App";

const deviceCapabilities = navigator as Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
const constrainedDevice = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
  || (deviceCapabilities.deviceMemory !== undefined && deviceCapabilities.deviceMemory <= 4)
  || deviceCapabilities.connection?.saveData === true;
if (constrainedDevice) document.documentElement.classList.add("performance-lite");
import ErrorBoundary from "./components/ErrorBoundary";

const appRoot = createRoot(document.getElementById("root")!);
window.setTimeout(() => {
  appRoot.render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}, 1000);
