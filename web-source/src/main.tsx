import "./fonts.css";
import { StrictMode } from "react";
import { preload } from "react-dom";
import { createRoot } from "react-dom/client";
import biruniPortrait from "./assets/al-biruni-illustration.webp";
import doomsdaySplashArtwork from "./assets/doomsday-wide.webp";
import { pageKeyForPath } from "./routing";
import { isDoomsdayEdition } from "./utils/doomsday";
import "./index.css";
import "./multipage.css";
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
if (pageKeyForPath() === "home") {
  preload(isDoomsdayEdition() ? doomsdaySplashArtwork : biruniPortrait, { as: "image", fetchPriority: "high" });
}

const appRoot = createRoot(document.getElementById("root")!);
appRoot.render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
