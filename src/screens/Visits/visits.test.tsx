import { screen, waitFor, within } from "@testing-library/react";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  admin,
  api,
  lan,
  miu,
  mochi,
  pastVisit,
  refuse,
  veterinarian,
  visit,
} from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

/** Looks on the page only, because the calendar of the date field is a table too. */
const rowsOf = () =>
  // The waiting page has a main part too, which the page replaces.
  waitFor(() => within(within(screen.getByRole("main")).getByRole("table")).getAllByRole("row"));

beforeEach(() => {
  api.signedInAs = lan;
  api.db.visits = [
    pastVisit,
    visit("v2", miu, { startedAt: "2026-03-10T03:00:00Z", emergency: true }),
    visit("v1", mochi, { startedAt: "2026-03-10T02:00:00Z" }),
  ];
});

describe("The Visits of the Clinic", () => {
  it("show who is there now, earliest started first", async () => {
    openApp("/visits");
    const [, first, second, ...others] = await rowsOf();

    expect(first).toHaveTextContent("10/03/2026 09:00MochiNguyễn Thị HoabacsiĐang khámMở");
    expect(second).toHaveTextContent("Cấp cứu");
    expect(others).toEqual([]);
    expect(screen.getByRole("link", { name: "Mở lượt khám của Mochi" })).toHaveAttribute(
      "href",
      `/pets/${mochi.id}/visits/v1`,
    );
  });

  it("show those that started on a day, open or completed", async () => {
    const { user, address, goBack } = openApp("/visits");
    await rowsOf();
    await user.click(screen.getByText("Theo ngày bắt đầu"));
    expect(await screen.findByText("Không có lượt khám nào bắt đầu trong ngày này.")).toBeVisible();
    const day = screen.getByLabelText("Ngày");
    await user.clear(day);
    await user.type(day, "10/03/2026{Enter}");

    // The past Visit started at 01:00 in Vietnam, which was still the day before in UTC.
    const [, first] = await rowsOf();
    expect(first).toHaveTextContent("10/03/2026 01:00");
    expect(first).toHaveTextContent("Đã hoàn tất");
    expect(await rowsOf()).toHaveLength(4);
    expect(address()).toBe("/visits?date=2026-03-10");
    await goBack();
    await goBack();
    expect(await rowsOf()).toHaveLength(3);
  });

  it("are loaded again with the button, and after a failure", async () => {
    api.server.use(
      http.get("*/clinics/:id/visits/open", () => refuse(503, "unavailable"), { once: true }),
    );
    const { user } = openApp("/visits");
    await user.click(await screen.findByRole("button", { name: "Thử lại" }));
    await rowsOf();
    api.db.visits = [];
    await user.click(screen.getByRole("button", { name: "Tải lại" }));

    expect(await screen.findByText("Hiện không có lượt khám nào đang mở.")).toBeVisible();
  });

  it.each([admin, veterinarian])("are for the front desk only, not for $role", async (person) => {
    api.signedInAs = person;
    openApp("/visits");

    expect(await screen.findByText("Bạn không có quyền truy cập trang Lượt khám.")).toBeVisible();
    expect(api.requests.filter((sent) => sent.includes("visits"))).toEqual([]);
  });
});
