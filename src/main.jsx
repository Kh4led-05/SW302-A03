import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/figtree";
import "./index.css";
import App from "./App.jsx";
import { TripProvider } from "./context/TripProvider.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <TripProvider>
        <App />
      </TripProvider>
    </ErrorBoundary>
  </StrictMode>,
);
