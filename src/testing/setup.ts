import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { startI18n } from "@/i18n/i18n";
import { api } from "./fakeApi";
import { closeApps } from "./openApp";

// The first form of Ant Design takes longer to render on a busy computer than the default of a second.
configure({ asyncUtilTimeout: 5_000 });

// jsdom does no layout, so it lacks what Ant Design asks about the window.
window.matchMedia = (query) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;

window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeAll(async () => {
  api.server.listen({ onUnhandledFrame: "error" });
  await startI18n();
});

afterEach(async () => {
  cleanup();
  closeApps();
  api.reset();
  localStorage.clear();
  await startI18n();
});

afterAll(() => {
  api.server.close();
});
