import { readFileSync } from "node:fs";

const css = readFileSync("src/global.css", "utf8");

// jsdom does not understand the CSS of Tailwind, so it gets the design tokens of global.css one by one.
for (const [, name, value] of css.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
  if (name && value) {
    document.documentElement.style.setProperty(name, value);
  }
}
