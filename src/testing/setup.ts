import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { startI18n } from "@/i18n/i18n";
import { theme } from "@/theme";
import { api } from "./fakeApi";
import { closeApps } from "./openApp";

// The first form of Ant Design takes longer to render on a busy computer than the default of a second.
configure({ asyncUtilTimeout: 5_000 });

// jsdom runs no animations, so a button could wait forever for the end of the one that removes its loading icon.
theme.token = { ...theme.token, motion: false };

// jsdom does no layout, so it lacks what Ant Design asks about the window.
window.matchMedia = (query) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;

// jsdom knows no pseudo-elements. It would answer for the element itself, and slowly report each question as an error.
const getComputedStyle = window.getComputedStyle.bind(window);
window.getComputedStyle = (element) => getComputedStyle(element);

// Ant Design writes 200 kB of CSS into the page, and jsdom matches all of it again for each element whose accessible
// name a test asks for. That took over a second for one row of a table. The browser flows show the real styles.
Object.defineProperty(HTMLStyleElement.prototype, "innerHTML", { set: () => undefined });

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
  // A request that the page sent just before would otherwise count for the next test.
  await new Promise((resolve) => setTimeout(resolve, 20));
  api.reset();
  localStorage.clear();
  await startI18n();
});

afterAll(() => {
  api.server.close();
});
