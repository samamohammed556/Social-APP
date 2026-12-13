import { ToastProvider } from "@heroui/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AuthProvider } from "./Context/AuthContext";
import { NotificationsProvider } from "./Context/NotificationsContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <NotificationsProvider>
        <ToastProvider placement="top end" />
        <App />
      </NotificationsProvider>
    </AuthProvider>
  </StrictMode>,
);
