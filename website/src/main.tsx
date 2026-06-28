import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import { siteDocumentTitle } from "./constants/branding";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import "./index.css";
import App from "./App.tsx";

document.title = siteDocumentTitle;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <HelmetProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </HelmetProvider>
    </BrowserRouter>
  </StrictMode>,
);
