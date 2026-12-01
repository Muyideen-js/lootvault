import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { applyTheme } from "./lib/theme";
import { LiveProvider } from "./lib/live";
import { VaultProvider } from "./lib/vault";
import { ToastProvider } from "./components/Toast";
import { WalletProvider } from "./components/WalletModal";
import "./index.css";

applyTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <WalletProvider>
          <LiveProvider>
            <VaultProvider>
              <App />
            </VaultProvider>
          </LiveProvider>
        </WalletProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
