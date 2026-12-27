import { StyleProvider } from "@ant-design/cssinjs";
import { ConfigProvider } from "antd";
import enUS from "antd/locale/en_US";
import viVN from "antd/locale/vi_VN";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router/dom";
import { useLanguage } from "@/hooks/useLanguage";
import type { createApp } from "./createApp";
import { theme } from "./theme";

export function App({ router, store }: Pick<ReturnType<typeof createApp>, "router" | "store">) {
  const locale = useLanguage() === "vi" ? viVN : enUS;
  return (
    <StyleProvider layer>
      <ConfigProvider locale={locale} theme={theme}>
        <Provider store={store}>
          <RouterProvider router={router} />
        </Provider>
      </ConfigProvider>
    </StyleProvider>
  );
}
