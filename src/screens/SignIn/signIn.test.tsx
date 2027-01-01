import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { apiErrorOf } from "@/api/apiError";
import { getClinic } from "@/api/clinics";
import { createCustomer, getCustomer } from "@/api/customers";
import { rootReducer } from "@/store/store";
import { arrived, holdAnswers } from "@/testing/answers";
import {
  admin,
  api,
  clinic,
  CORRELATION_ID,
  hoa,
  lan,
  minh,
  PASSWORD,
  refuse,
  veterinarian,
} from "@/testing/fakeApi";
import { openApp, seeInHeader, signInAs } from "@/testing/openApp";

const REFRESH = "POST /api/v1/auth/staff/refresh";
const SWITCH_USER = { name: "Đổi người dùng" };

const signInForm = () => screen.findByRole("heading", { name: "Đăng nhập" });
const customersPage = () => screen.findByRole("heading", { name: "Khách hàng" });
const header = () => within(screen.getByRole("banner"));

async function customersPageWithClinic(): Promise<void> {
  await customersPage();
  await header().findByText(/Quận 1/);
}

describe("Signing in", () => {
  it("opens the first page of the role and shows whose Sign-In is in use", async () => {
    const { user, address } = openApp();
    await signInAs(user, lan.username);

    await customersPage();
    expect(address()).toBe("/customers");
    expect(header().getByText("lan")).toBeVisible();
    expect(await header().findByText(`Nhân viên tiếp nhận · ${clinic.name}`)).toBeVisible();
    expect(screen.getByRole("menuitem", { name: /Khách hàng/ })).toBeVisible();
  });

  it("shows no Clinic for an Admin", async () => {
    const { user } = openApp();
    await signInAs(user, admin.username);

    await customersPage();
    expect(header().getByText("Quản trị viên")).toBeVisible();
    expect(api.countOf(`GET /api/v1/clinics/${clinic.id}`)).toBe(0);
  });

  it("gives a Veterinarian a home without a menu", async () => {
    const { user, address } = openApp("/customers");
    await signInAs(user, veterinarian.username);

    expect(await screen.findByRole("heading", { name: "Xin chào, bacsi" })).toBeVisible();
    expect(screen.getByText("Chưa có chức năng nào cho vai trò của bạn.")).toBeVisible();
    expect(screen.queryByText("Khách hàng")).not.toBeInTheDocument();
    expect(address()).toBe("/");
  });

  it("keeps the username, clears the password and focuses it when they are wrong", async () => {
    const { user } = openApp();
    await signInAs(user, lan.username, "sai");

    expect(await screen.findByText("Tên đăng nhập hoặc mật khẩu không đúng.")).toBeVisible();
    expect(screen.getByLabelText("Tên đăng nhập")).toHaveValue("lan");
    expect(screen.getByLabelText("Mật khẩu")).toHaveValue("");
    expect(screen.getByLabelText("Mật khẩu")).toHaveFocus();
  });

  it("keeps both fields when the service fails, and shows the support code", async () => {
    api.server.use(http.post("*/auth/staff/sign-in", () => refuse(503, "unavailable")));
    const { user } = openApp();
    await signInAs(user, lan.username);

    expect(await screen.findByText("Không thể đăng nhập.")).toBeVisible();
    expect(screen.getByText(`Mã hỗ trợ: ${CORRELATION_ID}`)).toBeVisible();
    expect(screen.getByLabelText("Tên đăng nhập")).toHaveValue("lan");
    expect(screen.getByLabelText("Mật khẩu")).toHaveValue(PASSWORD);
  });

  it("keeps the password out of every Redux action", async () => {
    const { user, store } = openApp();
    const actions: unknown[] = [];
    store.replaceReducer((state, action) => {
      actions.push(action);
      return rootReducer(state, action);
    });
    await signInAs(user, lan.username);
    await customersPageWithClinic();

    expect(JSON.stringify(actions)).toContain("access-token");
    expect(JSON.stringify(actions)).not.toContain(PASSWORD);
  });

  it("asks for both fields before it sends anything", async () => {
    const { user } = openApp();
    await signInForm();
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByText("Nhập tên đăng nhập.")).toBeInTheDocument();
    expect(screen.getByText("Nhập mật khẩu.")).toBeInTheDocument();
    expect(api.countOf("POST /api/v1/auth/staff/sign-in")).toBe(0);
  });

  it("sends one request when Enter is pressed again while it is pending", async () => {
    const answer = Promise.withResolvers<undefined>();
    api.server.use(http.post("*/auth/staff/sign-in", () => answer.promise));
    const { user } = openApp();
    await user.type(await screen.findByLabelText("Tên đăng nhập"), lan.username);
    await user.type(screen.getByLabelText("Mật khẩu"), `${PASSWORD}{Enter}`);
    await screen.findByRole("button", { name: /Đang đăng nhập…/ });
    await user.type(screen.getByLabelText("Mật khẩu"), "{Enter}");
    answer.resolve(undefined);

    await customersPage();
    expect(api.countOf("POST /api/v1/auth/staff/sign-in")).toBe(1);
  });
});

describe("Staying signed in", () => {
  it("opens the same page again after a reload", async () => {
    api.signedInAs = lan;
    const { address } = openApp("/customers");

    await customersPage();
    expect(address()).toBe("/customers");
  });

  it("offers to try again when the API cannot be reached", async () => {
    api.signedInAs = lan;
    api.server.use(http.post("*/auth/staff/refresh", () => HttpResponse.error(), { once: true }));
    const { user } = openApp();
    expect(await screen.findByText("Không kết nối được máy chủ.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Thử lại" }));

    await customersPage();
  });

  it("refreshes once for requests that fail together, and sends them again", async () => {
    api.signedInAs = lan;
    const { http: signedIn } = openApp();
    await customersPageWithClinic();
    const refreshes = api.countOf(REFRESH);
    api.expireAccessTokens();

    const answers = await Promise.all([
      getClinic(signedIn, clinic.id),
      getCustomer(signedIn, hoa.id),
    ]);
    expect(answers).toEqual([clinic, hoa]);
    expect(api.countOf(REFRESH)).toBe(refreshes + 1);
    expect(await customersPage()).toBeVisible();
  });

  it("stays signed in when the refresh fails on the connection", async () => {
    api.signedInAs = lan;
    const { http: signedIn } = openApp();
    await customersPage();
    api.expireAccessTokens();
    api.server.use(http.post("*/auth/staff/refresh", () => HttpResponse.error()));

    expect(await failureOf(getClinic(signedIn, clinic.id))).toMatchObject({
      status: null,
      code: null,
    });
    expect(await customersPage()).toBeVisible();
  });

  it("asks to sign in when the Sign-In has ended, and then opens the same page", async () => {
    api.signedInAs = lan;
    const { user, store, http: signedIn, address } = openApp("/customers");
    await customersPageWithClinic();
    api.signedInAs = undefined;
    api.expireAccessTokens();
    void failureOf(getClinic(signedIn, clinic.id));

    expect(await screen.findByText("Phiên đăng nhập đã hết hạn.")).toBeVisible();
    expect(screen.queryByText("lan")).not.toBeInTheDocument();
    expect(JSON.stringify(store.getState())).not.toMatch(/Quận 1|access-token/);
    await signInAs(user, minh.username);
    await customersPage();
    expect(address()).toBe("/customers");
    expect(header().getByText("minh")).toBeVisible();
  });

  it("does not repeat a request under the name of someone who signed in meanwhile", async () => {
    api.signedInAs = lan;
    const { http: signedIn } = openApp();
    await customersPage();
    const senders: (string | undefined)[] = [];
    api.server.use(
      http.post("*/api/v1/customers", ({ request }) => {
        const sender = api.senderOf(request);
        senders.push(sender?.username);
        return sender ? HttpResponse.json({}, { status: 201 }) : refuse(401, "unauthenticated");
      }),
    );
    api.expireAccessTokens();
    api.signedInAs = minh;

    const newCustomer = { name: "Khách thử", phoneNumber: "0900000001" };
    expect(await failureOf(createCustomer(signedIn, newCustomer))).toMatchObject({ status: 401 });
    expect(senders).toEqual([undefined]);
    await seeInHeader("minh");
  });
});

describe("Switching user", () => {
  it("signs out, forgets what the API answered and opens an empty form", async () => {
    api.signedInAs = lan;
    const { user, store, address } = openApp();
    await customersPageWithClinic();
    await user.click(screen.getByRole("button", SWITCH_USER));

    await signInForm();
    expect(screen.getByLabelText("Tên đăng nhập")).toHaveValue("");
    expect(screen.queryByText("Phiên đăng nhập đã hết hạn.")).not.toBeInTheDocument();
    expect(address()).toBe("/");
    expect(api.signedInAs).toBeUndefined();
    expect(JSON.stringify(store.getState())).not.toMatch(/Quận 1|lan|access-token/);
  });

  it("drops an answer to the earlier person that arrives after someone else signed in", async () => {
    api.signedInAs = lan;
    const { released, release } = holdAnswers();
    api.server.use(
      http.get(
        "*/api/v1/customers/:id",
        async () => {
          await released;
          return HttpResponse.json(hoa);
        },
        { once: true },
      ),
    );
    const { user, store } = openApp(`/customers/${hoa.id}`);
    await screen.findByText("Đang tải hồ sơ…");
    await user.click(screen.getByRole("button", SWITCH_USER));
    await signInAs(user, minh.username);
    await seeInHeader("minh");
    release();
    await arrived();

    expect(JSON.stringify(store.getState())).not.toContain("Nguyễn Thị Hoa");
  });

  it("says that the sign-out failed instead of showing the form", async () => {
    api.signedInAs = lan;
    api.server.use(http.post("*/auth/staff/sign-out", () => HttpResponse.error(), { once: true }));
    const { user } = openApp();
    await customersPage();
    await user.click(screen.getByRole("button", SWITCH_USER));

    expect(await screen.findByText("Chưa đăng xuất được.")).toBeVisible();
    expect(screen.queryByText("lan")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Mật khẩu")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    await signInForm();
    expect(api.signedInAs).toBeUndefined();
  });
});

describe("Language", () => {
  it("starts in Vietnamese and remembers English for the next visit", async () => {
    const { user, closeTab } = openApp();
    await signInForm();
    expect(document.documentElement.lang).toBe("vi");
    await user.click(screen.getByRole("button", { name: "Switch to English" }));

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeVisible();
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem("pet-health.language")).toBe("en");
    closeTab();
  });
});

async function failureOf(request: Promise<unknown>) {
  try {
    await request;
  } catch (failure) {
    return apiErrorOf(failure);
  }
  throw new Error("The request was expected to fail");
}
