import { type createBrowserRouter, matchPath, Navigate, type RouteObject } from "react-router";
import { createSignedInHttp } from "@/api/http";
import { PageFailed } from "@/layout/PageFailed";
import { areasOf, FEATURES, maySee } from "@/route/features";
import { SignInGate } from "@/route/SignInGate";
import { PaymentReturnPage } from "@/screens/PaymentReturn/PaymentReturnPage";
import { followSignIn, followSignOut, refreshSignIn, start } from "@/store/signInActions";
import { type Announcement, createStore } from "@/store/store";

const TABS_CHANNEL = "pet-health.sign-in";

/** Where PayOS leads a Customer after its checkout page. They have no Sign-In here. */
const PAYMENT_RETURN = "/payment-return";

const routes: RouteObject[] = [
  { path: PAYMENT_RETURN, element: <PaymentReturnPage /> },
  {
    element: <SignInGate />,
    errorElement: <PageFailed />,
    // The gate shows its own waiting page meanwhile.
    hydrateFallbackElement: <></>,
    children: [
      ...FEATURES.flatMap((feature) =>
        areasOf(feature).map(({ path, pages }) => ({
          path,
          children: [...pages, { path: "*", element: <Navigate to={feature.path} replace /> }],
        })),
      ),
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
  const openFirstPage = () => void router.navigate("/", { replace: true });
  const tabs = new BroadcastChannel(TABS_CHANNEL);
  const http = createSignedInHttp({
    current: () => store.getState().signIn,
    refresh: () => store.dispatch(refreshSignIn()),
  });
  const store = createStore({
    http,
    openFirstPage,
    openFirstPageUnlessAllowed: (role) => {
      if (!maySee(role, router.state.location.pathname)) {
        openFirstPage();
      }
    },
    announce: (announcement) => {
      tabs.postMessage(announcement);
    },
  });
  // The public page belongs to nobody, so it stays as it is whoever signs in or out on this browser.
  if (!matchPath(PAYMENT_RETURN, router.state.location.pathname)) {
    tabs.onmessage = ({ data }: MessageEvent<Announcement>) => {
      if (data === "signed-in") {
        void store.dispatch(followSignIn());
      } else {
        store.dispatch(followSignOut());
      }
    };
    void store.dispatch(start());
  }
  return {
    router,
    store,
    http,
    close: () => {
      tabs.close();
      router.dispose();
    },
  };
}
