import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, createPath } from "react-router";
import { App } from "../App";
import { createApp } from "../createApp";
import { PASSWORD } from "./fakeApi";

const opened: { close: () => void }[] = [];

/** Opens the app at an address, as a page load of the browser does. */
export function openApp(address = "/") {
  const app = createApp((routes) => createMemoryRouter(routes, { initialEntries: [address] }));
  opened.push(app);
  const { unmount } = render(<App router={app.router} store={app.store} />);
  return {
    user: userEvent.setup(),
    store: app.store,
    address: () => createPath(app.router.state.location),
    goTo: (path: string) => act(() => app.router.navigate(path)),
    goBack: () => act(() => app.router.navigate(-1)),
    closeTab: () => {
      unmount();
      app.close();
    },
  };
}

export function closeApps(): void {
  for (const app of opened.splice(0)) {
    app.close();
  }
}

export async function signInAs(
  user: ReturnType<typeof userEvent.setup>,
  username: string,
  password = PASSWORD,
): Promise<void> {
  await user.type(await screen.findByLabelText("Tên đăng nhập"), username);
  await user.type(screen.getByLabelText("Mật khẩu"), password);
  await user.click(screen.getByRole("button", { name: "Đăng nhập" }));
}
