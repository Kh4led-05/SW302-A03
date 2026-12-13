import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/figtree";
import "./index.css";
import App from "./App.jsx";
import { TripProvider } from "./context/TripProvider.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import Toast from "./components/Toast.jsx";

async function enableMocking() {
  const { worker } = await import("./mocks/browser.js");
  await worker.start({ onUnhandledRequest: "bypass" });
}

function render() {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <ErrorBoundary>
        <TripProvider>
          <App />
          <Toast />
        </TripProvider>
      </ErrorBoundary>
    </StrictMode>,
  );
}

enableMocking()
  .catch((error) => console.error("Mock server failed to start:", error))
  .finally(render);
