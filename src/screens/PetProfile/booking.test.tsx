import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { api, appointment, examination, hoa, lan, miu, mochi, refuse } from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";
import { daysAfter, displayDate, today } from "@/utils/dates";

/** A Wednesday or Thursday, so that the Clinic is open on it and closed on a Sunday soon after. */
const day = [3, 4, 5, 6, 7]
  .map((days) => daysAfter(today(), days))
  .find((date) => [3, 4].includes(new Date(date).getUTCDay()));
const DAY = day ?? daysAfter(today(), 8);
const BOOKINGS = "POST /api/v1/clinics/c1/appointments";
const BOOK_PATH = "*/api/v1/clinics/:id/appointments";
const inDialog = () => within(screen.getByRole("dialog"));
const slot = (name: string | RegExp) => inDialog().findByRole("radio", { name });
/** While it sends, a sign for it stands before the name. */
const submit = () => inDialog().getByRole("button", { name: /Đặt lịch$/ });
type User = ReturnType<typeof openApp>["user"];

async function chooseDate(user: User, date: string) {
  const field = inDialog().getByLabelText("Ngày hẹn");
  await user.clear(field);
  await user.type(field, `${displayDate(date)}{Enter}`);
}

/** Opens the dialog on the profile of the Pet and chooses the Service Category and the day. */
async function openBooking() {
  const app = openApp(`/pets/${mochi.id}`);
  await app.user.click(await screen.findByRole("button", { name: "Đặt lịch" }));
  await app.user.click(inDialog().getByRole("combobox", { name: "Nhóm dịch vụ" }));
  await app.user.click(await screen.findByTitle(examination.name));
  await chooseDate(app.user, DAY);
  return app;
}

beforeEach(() => {
  api.signedInAs = lan;
  api.db.appointments = [];
});

describe("Booking an Appointment", () => {
  it("offers the Time Slots of the day, and opens that day afterwards", async () => {
    api.db.appointments = [
      appointment("a1", miu, `${DAY}T09:00`),
      appointment("a2", miu, `${DAY}T09:30`),
      appointment("a3", miu, `${DAY}T09:30`),
    ];
    const { user, address } = await openBooking();
    expect(await slot("08:00 còn 2 chỗ")).toBeEnabled();
    expect(await slot("09:00 còn 1 chỗ")).toBeEnabled();
    expect(await slot("09:30 hết chỗ")).toBeDisabled();
    await user.click(await slot(/^09:00/));
    await user.type(inDialog().getByLabelText("Ghi chú"), " Bỏ ăn ");
    await user.click(submit());

    expect(await screen.findByRole("heading", { name: "Lịch hẹn" })).toBeVisible();
    expect(await screen.findByRole("cell", { name: "Bỏ ăn" })).toBeVisible();
    expect(address()).toBe(`/appointments?date=${DAY}`);
    expect(api.db.appointments.at(-1)).toMatchObject({
      petId: mochi.id,
      startsAt: `${DAY}T09:00`,
      note: "Bỏ ăn",
    });
  });

  it("starts in the list of the Customer too, and not at a Pet that is no longer active", async () => {
    const { user, goTo } = openApp(`/customers/${hoa.id}`);
    await user.click(await screen.findByRole("button", { name: "Đặt lịch cho Miu" }));
    expect(screen.getByRole("dialog", { name: "Đặt lịch cho Miu" })).toBeVisible();
    await user.click(submit());
    expect(await inDialog().findByText("Chọn nhóm dịch vụ.")).toBeInTheDocument();
    expect(await inDialog().findByText("Chọn khung giờ.")).toBeInTheDocument();
    expect(api.countOf(BOOKINGS)).toBe(0);

    Object.assign(api.db.pets[1] ?? {}, { status: "DECEASED" });
    await goTo(`/pets/${miu.id}`);
    expect(await screen.findByText("Đã mất")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Đặt lịch" })).not.toBeInTheDocument();
  });

  it("says when a day has no Time Slots, and forgets the one chosen before", async () => {
    const { user } = await openBooking();
    await user.click(await slot(/^08:00/));
    const sunday = [1, 2, 3, 4].map((n) => daysAfter(DAY, n)).find(isSunday) ?? "";
    await chooseDate(user, sunday);
    expect(await inDialog().findByText(/^Ngày này không có khung giờ/)).toBeVisible();
    await user.click(submit());

    expect(await inDialog().findByText("Chọn khung giờ.")).toBeInTheDocument();
    expect(api.countOf(BOOKINGS)).toBe(0);
  });

  it("offers no day before today or more than 60 days ahead", async () => {
    const { user } = await openBooking();
    for (const outside of [daysAfter(today(), -1), daysAfter(today(), 61)]) {
      await chooseDate(user, outside);
      await user.click(inDialog().getByLabelText("Ghi chú"));
      await waitFor(() => {
        expect(inDialog().getByLabelText("Ngày hẹn")).toHaveValue(displayDate(DAY));
      });
    }
  });

  it.each([
    ["slot-full", "Khung giờ này vừa hết chỗ. Chọn khung giờ khác."],
    ["time-slot-not-offered", "Khung giờ này không còn được nhận lịch. Chọn khung giờ khác."],
  ])("loads the Time Slots again after %s and keeps the draft", async (code, message) => {
    const { user } = await openBooking();
    await user.click(await slot(/^09:00/));
    await user.type(inDialog().getByLabelText("Ghi chú"), "Bỏ ăn");
    api.db.appointments = ["a1", "a2"].map((id) => appointment(id, miu, `${DAY}T09:00`));
    api.server.use(http.post(BOOK_PATH, () => refuse(409, code), { once: true }));
    await user.click(submit());

    expect(await inDialog().findByText(message)).toBeInTheDocument();
    expect(await slot("09:00 hết chỗ")).not.toBeChecked();
    expect(inDialog().getByLabelText("Ghi chú")).toHaveValue("Bỏ ăn");
    await user.click(await slot(/^10:00/));
    await user.click(submit());
    expect(await screen.findByText("10:00")).toBeVisible();
  });

  it("explains that the Pet is already booked", async () => {
    api.db.appointments = [appointment("a1", mochi, `${DAY}T09:00`)];
    const { user } = await openBooking();
    await user.click(await slot(/^09:00/));
    await user.click(submit());

    expect(
      await inDialog().findByText("Thú cưng này đã có lịch hẹn vào khung giờ đó."),
    ).toBeVisible();
  });

  it("finds the Appointment whose answer got lost instead of booking twice", async () => {
    const { user, address } = await openBooking();
    await user.click(await slot(/^09:00/));
    api.server.use(
      http.post(
        BOOK_PATH,
        () => {
          api.db.appointments.push(appointment("a1", mochi, `${DAY}T09:00`));
          return HttpResponse.error();
        },
        { once: true },
      ),
    );
    await user.click(submit());
    expect(await inDialog().findByText(/^Chưa xác định được kết quả/)).toBeVisible();
    expect(inDialog().queryByRole("button", { name: "Đặt lịch" })).not.toBeInTheDocument();
    await user.click(inDialog().getByRole("button", { name: "Kiểm tra lại" }));

    await waitFor(() => {
      expect(address()).toBe(`/appointments?date=${DAY}`);
    });
    expect(api.countOf(BOOKINGS)).toBe(1);
  });

  it("offers to book again only after it found nothing", async () => {
    const { user } = await openBooking();
    await user.click(await slot(/^09:00/));
    api.server.use(
      http.post(BOOK_PATH, () => HttpResponse.error(), { once: true }),
      http.get(BOOK_PATH, () => refuse(503, "unavailable"), { once: true }),
    );
    await user.click(submit());
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));
    // The first check fails, so nobody knows yet.
    await waitFor(() => {
      expect(api.countOf("GET /api/v1/clinics/c1/appointments")).toBe(1);
    });
    await user.click(await inDialog().findByRole("button", { name: /Kiểm tra lại$/ }));
    expect(await inDialog().findByText(/^Thay đổi chưa được lưu/)).toBeVisible();
    await user.click(submit());

    expect(await screen.findByRole("heading", { name: "Lịch hẹn" })).toBeVisible();
    expect(api.db.appointments).toHaveLength(1);
  });
});

function isSunday(date: string): boolean {
  return new Date(date).getUTCDay() === 0;
}
