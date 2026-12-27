import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { App } from "./App";
import { createApp } from "./createApp";
import { startI18n } from "./i18n/i18n";
import "./styles.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("index.html has no element with the id root");
}
await startI18n();
const { router, store } = createApp(createBrowserRouter);
createRoot(root).render(
  <StrictMode>
    <App router={router} store={store} />
  </StrictMode>,
);
