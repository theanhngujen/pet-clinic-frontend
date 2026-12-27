import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { generatedApi } from "@/api/generatedApi";
import type { RootState } from "@/store/store";
import { holdAnswers } from "@/testing/answers";
import { admin, api, CORRELATION_ID, foreigner, hoa, lan, refuse } from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

const NEW_NUMBER = "0903 000 111";
const LOOKUP = "*/api/v1/customers";
const SEARCH = { name: /Tìm khách/ };
const CREATE = { name: "Tạo khách hàng" };
const OPEN_PROFILE = { name: "Mở hồ sơ" };

const phoneField = () => screen.findByLabelText("Số điện thoại");
const result = () => screen.findByRole("region", { name: "Kết quả tra cứu" });
const noResult = () => screen.queryByRole("region", { name: "Kết quả tra cứu" });

const isAnswered = (phoneNumber: string) => (state: RootState) =>
  generatedApi.endpoints.customerFindByPhoneNumber.select({ phoneNumber })(state).isSuccess;

async function openLookup() {
  const app = openApp("/customers");
  return { ...app, phone: await phoneField() };
}

beforeEach(() => {
  api.signedInAs = lan;
});

describe("Looking a Customer up", () => {
  it("starts in an empty field and finds the Customer of the number as typed", async () => {
    const { user, phone, address } = await openLookup();
    expect(phone).toHaveFocus();
    expect(noResult()).not.toBeInTheDocument();
    await user.type(phone, "+84 912-345-678{Enter}");

    expect(within(await result()).getByText("Nguyễn Thị Hoa")).toBeVisible();
    expect(within(await result()).getByText("0912 345 678")).toBeVisible();
    expect(api.lookups).toEqual(["+84 912-345-678"]);
    expect(address()).toBe("/customers");

    await user.click(screen.getByRole("button", OPEN_PROFILE));
    expect(await screen.findByRole("heading", { name: "Hồ sơ khách hàng" })).toBeVisible();
    expect(address()).toBe(`/customers/${hoa.id}`);
  });

  it("shows a missing name, and a foreign number in international form", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, "0987654321");
    await user.click(screen.getByRole("button", SEARCH));
    expect(within(await result()).getByText("Chưa có tên")).toBeVisible();

    await user.clear(phone);
    await user.type(phone, foreigner.phoneNumber);
    await user.click(screen.getByRole("button", SEARCH));
    expect(await screen.findByText("+1 415 555 2671")).toBeVisible();
  });

  it("sends one request while the search is pending", async () => {
    const { released, release } = holdAnswers();
    api.server.use(
      http.get(LOOKUP, async () => {
        await released;
        return HttpResponse.json([hoa]);
      }),
    );
    const { user, phone } = await openLookup();
    await user.type(phone, "0912345678{Enter}");
    expect(await screen.findByText("Đang tìm…")).toBeVisible();
    await user.type(phone, "{Enter}{Enter}");
    release();

    expect(await result()).toBeVisible();
    expect(api.countOf("GET /api/v1/customers")).toBe(1);
  });

  it("offers Customer Service Staff to create a Customer for a new number", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, `${NEW_NUMBER}{Enter}`);

    expect(await screen.findByText("Chưa tìm thấy khách hàng với số này.")).toBeVisible();
    expect(screen.getByRole("button", CREATE)).toBeVisible();
  });

  it("shows an Admin the empty result without a way to create", async () => {
    api.signedInAs = admin;
    const { user, phone } = await openLookup();
    await user.type(phone, `${NEW_NUMBER}{Enter}`);

    expect(await screen.findByText("Chưa tìm thấy khách hàng với số này.")).toBeVisible();
    expect(screen.queryByRole("button", CREATE)).not.toBeInTheDocument();
  });

  it("asks for a number before it sends anything", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, "  {Enter}");

    expect(await screen.findByText("Nhập số điện thoại.")).toBeInTheDocument();
    expect(api.lookups).toEqual([]);
  });

  it("explains a number that the API cannot read next to the field, and keeps it", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, "0912");
    await user.click(screen.getByRole("button", SEARCH));

    expect(await screen.findByText(/^Số điện thoại không hợp lệ/)).toBeInTheDocument();
    expect(phone).toHaveValue("0912");
    expect(phone).toHaveFocus();
    expect(phone).toBeInvalid();
    expect(phone).toHaveAccessibleDescription(/^Số điện thoại không hợp lệ/);

    await user.type(phone, "345678{Enter}");
    expect(await result()).toBeVisible();
    expect(phone).toBeValid();
  });

  it("keeps the number when the search fails and searches again on request", async () => {
    api.server.use(http.get(LOOKUP, () => refuse(503, "service-unavailable"), { once: true }));
    const { user, phone } = await openLookup();
    await user.type(phone, "0912345678{Enter}");

    expect(await screen.findByText("Không thể tra cứu.")).toBeVisible();
    expect(screen.getByText(`Mã hỗ trợ: ${CORRELATION_ID}`)).toBeVisible();
    expect(phone).toHaveValue("0912345678");
    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await result()).toBeVisible();
    expect(phone).toHaveFocus();
  });

  it("does not show an earlier answer for a search that failed", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, "0912345678{Enter}");
    expect(await result()).toBeVisible();
    api.server.use(http.get(LOOKUP, () => HttpResponse.error()));
    await user.type(phone, "{Enter}");

    expect(await screen.findByText("Không thể tra cứu.")).toBeVisible();
    expect(noResult()).not.toBeInTheDocument();
  });

  it("drops the result, and an answer still on its way, when the number is edited", async () => {
    const { user, phone, store } = await openLookup();
    await user.type(phone, `${NEW_NUMBER}{Enter}`);
    expect(await screen.findByRole("button", CREATE)).toBeVisible();
    await user.type(phone, "2");
    expect(noResult()).not.toBeInTheDocument();
    expect(screen.queryByRole("button", CREATE)).not.toBeInTheDocument();

    const { released, release } = holdAnswers();
    api.server.use(
      http.get(LOOKUP, async ({ request }) => {
        if (!request.url.endsWith(encodeURIComponent(hoa.phoneNumber))) {
          return undefined;
        }
        await released;
        return HttpResponse.json([hoa]);
      }),
    );
    await user.clear(phone);
    await user.type(phone, `${hoa.phoneNumber}{Enter}`);
    expect(await screen.findByText("Đang tìm…")).toBeVisible();
    await user.clear(phone);
    await user.type(phone, "0987654321{Enter}");
    expect(await screen.findByText("Chưa có tên")).toBeVisible();
    release();
    await waitFor(() => {
      expect(isAnswered(hoa.phoneNumber)(store.getState())).toBe(true);
    });
    expect(screen.getByText("Chưa có tên")).toBeVisible();
  });

  it("finishes the search after the access token expired", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, "0912345678");
    api.expireAccessTokens();
    await user.type(phone, "{Enter}");

    expect(await result()).toBeVisible();
    expect(phone).toHaveValue("0912345678");
  });

  it("forgets the number and the result when the person leaves", async () => {
    const { user, phone, store } = await openLookup();
    await user.type(phone, "0912345678{Enter}");
    expect(await result()).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Đổi người dùng" }));

    expect(await screen.findByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    expect(JSON.stringify(store.getState())).not.toContain("912345678");
  });

  it("forgets the number and the result when the Sign-In has ended", async () => {
    const { user, phone, store } = await openLookup();
    await user.type(phone, "0912345678{Enter}");
    expect(await result()).toBeVisible();
    api.expireAccessTokens();
    api.signedInAs = undefined;
    await user.type(phone, "{Enter}");

    expect(await screen.findByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    expect(JSON.stringify(store.getState())).not.toContain("912345678");
  });

  it("works the same in English", async () => {
    const { user, phone } = await openLookup();
    await user.type(phone, "0912345678{Enter}");
    expect(await result()).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Switch to English" }));

    expect(screen.getByLabelText("Phone number")).toHaveValue("0912345678");
    expect(screen.getByRole("region", { name: "Search result" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Open profile" })).toBeVisible();
  });
});
