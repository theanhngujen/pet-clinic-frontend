import { screen, within } from "@testing-library/react";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  admin,
  api,
  invoice,
  lan,
  miu,
  mochi,
  refuse,
  serviceLine,
  visit,
} from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

const DAY = "/invoices?date=2026-12-31";
const atMochi = visit("v1", mochi, { state: "COMPLETED" });
const atMiu = visit("v2", miu, { state: "COMPLETED" });

const revenue = async () =>
  within(await screen.findByRole("region", { name: "Doanh thu trong ngày" }));
const amountOf = async (label: string) =>
  (await revenue()).getByText(label).nextElementSibling?.textContent;

beforeEach(() => {
  api.signedInAs = lan;
  api.db.invoices = [
    invoice("i1", atMochi, [serviceLine("l1", "Tắm sấy", 200_000)], {
      state: "PAID",
      paymentMethod: "CASH",
      // Already the 31st in Vietnam.
      paidAt: "2026-12-30T18:00:00Z",
    }),
    invoice("i2", atMiu, [serviceLine("l2", "Khám tổng quát", 150_000)], {
      state: "REFUNDED",
      paymentMethod: "BANK_TRANSFER",
      paidAt: "2026-12-30T03:00:00Z",
      // The money was returned another way than it came.
      refund: { reason: "Thu nhầm", method: "CASH", refundedAt: "2026-12-31T03:00:00Z" },
    }),
    invoice("i3", atMochi, [serviceLine("l3", "Khám tổng quát", 1_000)]),
  ];
});

describe("The Invoices of a day", () => {
  it("are those paid or refunded then, with the Revenue by Payment Method", async () => {
    openApp(DAY);

    expect(await amountOf("Tiền mặt")).toMatch(/^200\.000/);
    expect(await amountOf("Chuyển khoản")).toMatch(/^-150\.000/);
    expect(await amountOf("Tổng cộng")).toMatch(/^50\.000/);
    const list = within(screen.getByRole("region", { name: "Hóa đơn đã thu hoặc hoàn tiền" }));
    expect(list.getAllByRole("link", { name: /^Mở hóa đơn/ })).toHaveLength(2);
    expect(list.getByRole("row", { name: /Mochi.*Tiền mặt 200\.000\s₫ 0\s₫/ })).toBeVisible();
    expect(list.getByRole("row", { name: /Miu.*Chuyển khoản 0\s₫ -150\.000\s₫/ })).toBeVisible();
  });

  it("lead to the Invoice and to other days", async () => {
    const { user, address } = openApp(DAY);
    await user.click(await screen.findByRole("button", { name: "Ngày trước" }));
    expect(await amountOf("Chuyển khoản")).toMatch(/^150\.000/);
    await user.click(screen.getByRole("link", { name: "Mở hóa đơn của Miu" }));

    expect(await screen.findByText("Thu nhầm")).toBeVisible();
    expect(address()).toBe(`/pets/${miu.id}/visits/v2/invoice`);
  });

  it("can be none", async () => {
    openApp("/invoices?date=2026-01-01");

    expect(await screen.findByText(/^Không có hóa đơn nào được thu/)).toBeVisible();
    expect(await amountOf("Tổng cộng")).toMatch(/^0/);
  });

  it("load again after a failure", async () => {
    api.server.use(
      http.get("*/api/v1/clinics/:id/invoices", () => refuse(503, "unavailable"), { once: true }),
    );
    const { user } = openApp(DAY);
    await user.click(await screen.findByRole("button", { name: "Thử lại" }));

    expect(await amountOf("Tiền mặt")).toMatch(/^200\.000/);
  });

  it("are not for an Admin", async () => {
    api.signedInAs = admin;
    openApp(DAY);

    expect(await screen.findByText("Bạn không có quyền truy cập trang Hóa đơn.")).toBeVisible();
  });
});
