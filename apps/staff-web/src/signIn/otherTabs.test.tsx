import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api, lan, minh } from "../testing/fakeApi";
import { openApp, signInAs } from "../testing/openApp";

/** Another tab of the app in the same browser, which shares the refresh cookie. */
let otherTab: BroadcastChannel;
let heard: unknown[];

beforeEach(() => {
  heard = [];
  otherTab = new BroadcastChannel("pet-health.sign-in");
  otherTab.onmessage = ({ data }) => heard.push(data);
});

afterEach(() => {
  otherTab.close();
});

describe("Other tabs", () => {
  it("shows the person who signed in on another tab, on their first page", async () => {
    api.signedInAs = lan;
    const { store } = openApp();
    await screen.findByText("lan");
    api.signedInAs = minh;
    otherTab.postMessage("signed-in");

    expect(await screen.findByText("minh")).toBeVisible();
    expect(screen.queryByText("lan")).not.toBeInTheDocument();
    expect(store.getState().signIn).toMatchObject({ staffMember: minh });
  });

  it("leaves the form when someone signed in on another tab", async () => {
    openApp();
    await screen.findByRole("heading", { name: "Đăng nhập" });
    api.signedInAs = lan;
    otherTab.postMessage("signed-in");

    expect(await screen.findByText("lan")).toBeVisible();
  });

  it("opens the form when the person signed out on another tab", async () => {
    api.signedInAs = lan;
    const { address } = openApp("/customers");
    await screen.findByText("lan");
    otherTab.postMessage("signed-out");

    expect(await screen.findByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    expect(screen.queryByText("lan")).not.toBeInTheDocument();
    expect(address()).toBe("/");
  });

  it("hears of a sign-in and a sign-out on this tab", async () => {
    const { user } = openApp();
    await signInAs(user, lan.username);
    await user.click(await screen.findByRole("button", { name: "Đổi người dùng" }));

    await waitFor(() => {
      expect(heard).toEqual(["signed-in", "signed-out"]);
    });
  });
});
