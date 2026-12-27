import type { createBrowserRouter, RouteObject } from "react-router";
import { FEATURES } from "./shell/features";
import { followSignIn, followSignOut, start } from "./signIn/signInActions";
import { SignInGate } from "./signIn/SignInGate";
import { type Announcement, createStore } from "./store";

const TABS_CHANNEL = "pet-health.sign-in";

const routes: RouteObject[] = [
  {
    element: <SignInGate />,
    children: [
      ...FEATURES.map(({ path, page }) => ({ path, element: page })),
      // The shell answers every other address with the first page of the person's role.
      { path: "*", element: null },
    ],
  },
];

/** Puts the pages, the store and the connection to the other tabs together, and looks up whose Sign-In this is. */
export function createApp(
  createRouter: (routes: RouteObject[]) => ReturnType<typeof createBrowserRouter>,
) {
  const router = createRouter(routes);
  const tabs = new BroadcastChannel(TABS_CHANNEL);
  const store = createStore({
    openFirstPage: () => void router.navigate("/", { replace: true }),
    announce: (announcement) => {
      tabs.postMessage(announcement);
    },
  });
  tabs.onmessage = ({ data }: MessageEvent<Announcement>) => {
    if (data === "signed-in") {
      void store.dispatch(followSignIn());
    } else {
      store.dispatch(followSignOut());
    }
  };
  void store.dispatch(start());
  return {
    router,
    store,
    close: () => {
      tabs.close();
      router.dispose();
    },
  };
}
