import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { startI18n } from "@/i18n/i18n";
import { App } from "./App";
import { createApp } from "./createApp";

const root = document.getElementById("root");
if (!root) {
  throw new Error("index.html has no element with the id root");
}
if (import.meta.env.MODE === "mock") {
  const { startMockApi } = await import("@/mock/browser");
  await startMockApi();
}
await startI18n();
const { router, store } = createApp(createBrowserRouter);
createRoot(root).render(
  <StrictMode>
    <App router={router} store={store} />
  </StrictMode>,
);
