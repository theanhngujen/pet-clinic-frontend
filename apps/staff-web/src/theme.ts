import type { ThemeConfig } from "antd";

const FONTS = '"Aptos", "Segoe UI", system-ui, sans-serif';

/** The colors and sizes of Ant Design. styles.css has those of the layout around its components. */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: "#176453",
    colorInfo: "#176453",
    colorLink: "#176453",
    colorTextBase: "#182d30",
    colorBgLayout: "#f2f5f3",
    borderRadius: 8,
    controlHeight: 40,
    fontFamily: FONTS,
    fontSize: 15,
  },
  components: {
    Menu: {
      darkItemBg: "transparent",
      darkItemColor: "#cfdfdb",
      darkItemHoverBg: "#214648",
      darkItemSelectedBg: "#2b5557",
      darkItemSelectedColor: "#ffffff",
    },
  },
};
