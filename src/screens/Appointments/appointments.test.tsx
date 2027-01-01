import { screen, waitFor, within } from "@testing-library/react";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  admin,
  api,
  appointment,
  grooming,
  hoa,
  lan,
  miu,
  mochi,
  refuse,
  veterinarian,
} from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";
import { today } from "@/utils/dates";

const DAY = "2027-03-10";
const NEXT_DAY = "2027-03-11";
const CANCEL = { name: "Hủy lịch của Mochi lúc 09:00" };
const CHECK_IN = { name: "Tiếp nhận Mochi lúc 09:00" };
const inDialog = () => within(screen.getByRole("dialog"));
const table = async () => within(await screen.findByRole("table"));

beforeEach(() => {
  api.signedInAs = lan;
  api.db.appointments = [
    appointment("a1", mochi, `${DAY}T09:00`, { note: "Bỏ ăn" }),
    appointment("a2", miu, `${DAY}T09:00`, { state: "NO_SHOW", serviceCategoryId: grooming.id }),
    appointment("a3", miu, `${DAY}T08:00`, {
      state: "CANCELLED",
      cancellationReason: "Khách bận",
    }),
    appointment("a4", miu, `${NEXT_DAY}T10:30`, { state: "COMPLETED" }),
  ];
});

describe("The Appointments of a day", () => {
  it("are listed by Time Slot in every state", async () => {
    openApp(`/appointments?date=${DAY}`);

    const [, first, second, third] = (await table()).getAllByRole("row");
    expect(first).toHaveTextContent("08:00MiuNguyễn Thị HoaKhám bệnhĐã hủyLý do: Khách bận");
    expect(second).toHaveTextContent("09:00MochiNguyễn Thị HoaKhám bệnhBỏ ănĐã đặt");
    // The time stands once for its Time Slot.
    expect(third).toHaveTextContent(/^MiuNguyễn Thị HoaGroomingKhông đến$/);
    expect(screen.getAllByRole("button", { name: /^(Tiếp nhận|Hủy lịch) / })).toHaveLength(2);
  });

  it("open on today in Vietnam, and on any other day", async () => {
    api.db.appointments.push(appointment("a5", mochi, `${today()}T11:00`));
    const { user, address, goBack } = openApp("/appointments");
    expect(await screen.findByText("11:00")).toBeVisible();
    expect(screen.getByRole("button", { name: "Hôm nay" })).toBeDisabled();

    const day = screen.getByLabelText("Ngày");
    await user.clear(day);
    await user.type(day, "10/03/2027{Enter}");
    expect(await screen.findByText("Bỏ ăn")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Ngày sau" }));
    expect(await screen.findByText("10:30")).toBeVisible();
    expect(address()).toBe(`/appointments?date=${NEXT_DAY}`);
    await user.click(screen.getByRole("button", { name: "Ngày sau" }));
    expect(await screen.findByText("Không có lịch hẹn nào trong ngày này.")).toBeVisible();
    await goBack();
    expect(await screen.findByText("10:30")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Hôm nay" }));
    expect(await screen.findByText("11:00")).toBeVisible();
  });

  it("are loaded again with the button, and after a failure", async () => {
    api.server.use(
      http.get("*/clinics/:id/appointments", () => refuse(503, "unavailable"), { once: true }),
    );
    const { user } = openApp(`/appointments?date=${DAY}`);
    await user.click(await screen.findByRole("button", { name: "Thử lại" }));
    await table();
    api.db.appointments.push(appointment("a6", miu, `${DAY}T15:00`));
    await user.click(screen.getByRole("button", { name: "Tải lại" }));

    expect(await screen.findByText("15:00")).toBeVisible();
  });

  it("lead to the Pet, the Customer and the page to book on", async () => {
    openApp(`/appointments?date=${DAY}`);
    const rows = await table();

    expect(rows.getByRole("link", { name: "Mochi" })).toHaveAttribute("href", `/pets/${mochi.id}`);
    expect(rows.getAllByRole("link", { name: "Nguyễn Thị Hoa" })[0]).toHaveAttribute(
      "href",
      `/customers/${hoa.id}`,
    );
    expect(screen.getByRole("link", { name: "Đặt lịch cho khách" })).toHaveAttribute(
      "href",
      "/customers",
    );
  });

  it.each([admin, veterinarian])("are for the front desk only, not for $role", async (person) => {
    api.signedInAs = person;
    openApp("/appointments");

    expect(await screen.findByText("Bạn không có quyền truy cập trang Lịch hẹn.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Lịch hẹn" })).not.toBeInTheDocument();
    expect(api.requests.filter((sent) => sent.includes("appointments"))).toEqual([]);
  });
});

describe("Cancelling an Appointment", () => {
  it("needs a reason, which the Customer does not see", async () => {
    const { user } = openApp(`/appointments?date=${DAY}`);
    await user.click(await screen.findByRole("button", CANCEL));
    const reason = inDialog().getByLabelText("Lý do hủy");
    expect(reason).toHaveAccessibleDescription("Khách hàng không thấy lý do này.");
    expect(reason).toHaveAttribute("maxlength", "500");
    await user.click(inDialog().getByRole("button", { name: "Hủy lịch" }));
    expect(await inDialog().findByText("Nhập lý do hủy.")).toBeInTheDocument();
    await user.type(reason, "Khách đổi ý");
    await user.click(inDialog().getByRole("button", { name: "Hủy lịch" }));

    expect(await screen.findByText("Lý do: Khách đổi ý")).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(screen.queryByRole("button", CHECK_IN)).not.toBeInTheDocument();
  });

  it("shows the day as it is when the Appointment changed meanwhile", async () => {
    const { user } = openApp(`/appointments?date=${DAY}`);
    await user.click(await screen.findByRole("button", CANCEL));
    Object.assign(api.db.appointments[0] ?? {}, { state: "CHECKED_IN" });
    await user.type(inDialog().getByLabelText("Lý do hủy"), "Khách đổi ý");
    await user.click(inDialog().getByRole("button", { name: "Hủy lịch" }));
    expect(
      await inDialog().findByText("Lịch hẹn này không còn ở trạng thái đã đặt."),
    ).toBeVisible();
    await user.click(inDialog().getByRole("button", { name: "Hủy" }));

    expect(await screen.findByText("Đã tiếp nhận")).toBeVisible();
    expect(screen.queryByRole("button", CANCEL)).not.toBeInTheDocument();
  });
});

describe("Checking in an Appointment", () => {
  it("asks for a Veterinarian and starts the Visit", async () => {
    const { user } = openApp(`/appointments?date=${DAY}`);
    await user.click(await screen.findByRole("button", CHECK_IN));
    await user.click(inDialog().getByRole("button", { name: "Tiếp nhận" }));
    expect(await inDialog().findByText("Chọn bác sĩ.")).toBeInTheDocument();
    await user.click(inDialog().getByRole("combobox", { name: "Bác sĩ" }));
    await user.click(await screen.findByTitle("bacsi"));
    await user.click(inDialog().getByRole("button", { name: "Tiếp nhận" }));

    expect(await screen.findByText("Đang khám")).toBeVisible();
    expect(api.db.appointments[0]?.state).toBe("CHECKED_IN");
    expect(api.db.visits.at(-1)).toMatchObject({
      appointmentId: "a1",
      petId: mochi.id,
      veterinarianId: veterinarian.id,
    });
  });

  it("loads the Veterinarians again after a failure", async () => {
    api.server.use(
      http.get("*/clinics/:id/veterinarians", () => refuse(503, "unavailable"), { once: true }),
    );
    const { user } = openApp(`/appointments?date=${DAY}`);
    await user.click(await screen.findByRole("button", CHECK_IN));
    await user.click(await inDialog().findByRole("button", { name: "Thử lại" }));

    expect(await inDialog().findByRole("combobox", { name: "Bác sĩ" })).toBeVisible();
  });
});
