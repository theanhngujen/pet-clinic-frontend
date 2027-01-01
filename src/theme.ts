import type { ThemeConfig } from "antd";
import "./global.css";

const tokens = getComputedStyle(document.documentElement);

/** The value of a design token. Ant Design computes other colors from it, so a `var()` would not do. */
function token(name: `--${string}`): string {
  const value = tokens.getPropertyValue(name).trim();
  if (!value) {
    throw new Error(`global.css does not define ${name}`);
  }
  return value;
}

function pixels(name: `--${string}`): number {
  return Number.parseFloat(token(name));
}

/** Gives Ant Design the design tokens of global.css. */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: token("--color-primary"),
    colorInfo: token("--color-primary"),
    // What Ant Design computes from a dark primary color is too dark to read text on.
    colorInfoBg: token("--color-canvas"),
    colorInfoBorder: token("--color-line"),
    colorLink: token("--color-primary"),
    colorTextBase: token("--color-ink"),
    colorBgLayout: token("--color-canvas"),
    borderRadius: pixels("--radius-control"),
    controlHeight: pixels("--height-control"),
    fontFamily: token("--font-sans"),
    fontSize: pixels("--text-control"),
  },
  components: {
    Segmented: {
      // The default is the color of the page behind it.
      trackBg: token("--color-line"),
      itemColor: token("--color-ink"),
    },
    Menu: {
      darkItemBg: "transparent",
      darkItemColor: token("--color-rail-text"),
      darkItemHoverBg: token("--color-rail-hover"),
      darkItemSelectedBg: token("--color-rail-selected"),
      darkItemSelectedColor: "#ffffff",
    },
  },
};
