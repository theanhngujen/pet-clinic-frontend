import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  api,
  bath,
  consultation,
  hoa,
  lan,
  mochi,
  pastVisit,
  refuse,
  servicePerformed,
  teethCleaning,
  veterinarian,
  visit,
} from "@/testing/fakeApi";
import { arrived } from "@/testing/answers";
import { openApp } from "@/testing/openApp";

const PAGE = `/pets/${mochi.id}/visits/v1`;
const SERVICES = "*/api/v1/visits/v1/services";
const inDialog = () => within(screen.getByRole("dialog"));
const services = async () =>
  within(await screen.findByRole("region", { name: "Dịch vụ đã thực hiện" }));
type User = ReturnType<typeof openApp>["user"];

const current = () => api.db.visits.find(({ id }) => id === "v1");

async function dialogIsGone() {
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

async function saveWeight(user: User, typed: string) {
  const field = inDialog().getByLabelText("Cân nặng");
  await user.clear(field);
  await user.type(field, typed);
  await user.click(inDialog().getByRole("button", { name: "Lưu" }));
}

async function chooseService(user: User, search: string, title: RegExp) {
  await user.click(await screen.findByRole("button", { name: "Thêm dịch vụ" }));
  await user.type(inDialog().getByRole("combobox", { name: "Dịch vụ" }), search);
  await user.click(await screen.findByTitle(title));
}

const add = (user: User) => user.click(inDialog().getByRole("button", { name: "Thêm" }));

beforeEach(() => {
  api.signedInAs = lan;
  api.db.visits = [
    pastVisit,
    visit("v1", mochi, { startedAt: "2026-12-31T02:00:00Z", weightKg: 4.5 }),
  ];
  api.db.servicesPerformed = [servicePerformed("s1", bath, "v1", 200_000)];
});

describe("The page of a Visit", () => {
  it("opens from the profile of the Pet and shows what is known", async () => {
    Object.assign(current() ?? {}, { emergency: true });
    const { user, address } = openApp(`/pets/${mochi.id}`);
    await user.click(await screen.findByRole("link", { name: "31/12/2026 09:00" }));

    expect(await screen.findByText("4,5 kg")).toBeVisible();
    expect(address()).toBe(PAGE);
    expect(screen.getByText("Cấp cứu")).toBeVisible();
    expect(screen.getByText("bacsi")).toBeVisible();
    expect(screen.getByRole("link", { name: "Nguyễn Thị Hoa" })).toHaveAttribute(
      "href",
      `/customers/${hoa.id}`,
    );
    expect(await (await services()).findByText("Tắm sấy")).toBeVisible();
    expect(screen.queryByRole("region", { name: "Bệnh án" })).not.toBeInTheDocument();
  });

  it("shows the diagnosis and the Prescription once they are written", async () => {
    const { user } = openApp(PAGE);
    await screen.findByText("4,5 kg");
    Object.assign(current()?.medicalRecord ?? {}, {
      diagnosis: "Viêm da",
      internalNote: "Khách khó tính",
      prescription: [
        {
          id: "m1",
          visitId: "v1",
          medicineId: "id-of-amoxicillin",
          medicineName: "Amoxicillin",
          dosage: "2 viên mỗi ngày",
          quantity: 10,
          unitPrice: 5_000,
          prescribedAt: "2026-12-31T02:30:00Z",
        },
      ],
    });
    await user.click(screen.getByRole("button", { name: "Tải lại" }));

    const record = within(await screen.findByRole("region", { name: "Bệnh án" }));
    expect(record.getByText("Viêm da")).toBeVisible();
    expect(record.getByRole("row", { name: "Amoxicillin 2 viên mỗi ngày 10" })).toBeVisible();
    expect(screen.queryByText("Khách khó tính")).not.toBeInTheDocument();
  });

  it("offers no changes once the Visit is completed", async () => {
    api.db.servicesPerformed = [servicePerformed("s2", consultation, pastVisit.id, 150_000)];
    openApp(`/pets/${mochi.id}/visits/${pastVisit.id}`);

    expect(await (await services()).findByText("Khám tổng quát")).toBeVisible();
    expect(screen.getByText("Đã hoàn tất")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /cân nặng|dịch vụ|Hoàn tất/ }),
    ).not.toBeInTheDocument();
  });

  it("of another Clinic is only read, without its Services", async () => {
    Object.assign(current() ?? {}, { clinicId: "c2", clinicName: "Pet Health Quận 7" });
    openApp(PAGE);

    expect(await screen.findByText("Pet Health Quận 7")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /cân nặng|dịch vụ|Hoàn tất/ }),
    ).not.toBeInTheDocument();
    expect(api.countOf("GET /api/v1/visits/v1/services")).toBe(0);
    expect(screen.queryByRole("link", { name: "Xem hóa đơn" })).not.toBeInTheDocument();
  });

  it("says when the Pet has no such Visit", async () => {
    openApp(`/pets/${mochi.id}/visits/other`);

    expect(await screen.findByText("Không tìm thấy lượt khám.")).toBeVisible();
  });
});

describe("The weight", () => {
  it("is recorded with a comma or a point, and prices the Services again", async () => {
    const { user } = openApp(PAGE);
    expect(await (await services()).findByText(/200\.000/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Sửa cân nặng" }));
    expect(inDialog().getByLabelText("Cân nặng")).toHaveValue("4,5");
    await saveWeight(user, "6.25");

    expect(await screen.findByText("6,25 kg")).toBeVisible();
    expect(await (await services()).findByText(/300\.000/)).toBeVisible();
    await dialogIsGone();
  });

  it.each(["", "0", "0,00", "1000", "4,555", "-1", "nặng"])("cannot be '%s'", async (typed) => {
    const { user } = openApp(PAGE);
    await user.click(await screen.findByRole("button", { name: "Sửa cân nặng" }));
    await saveWeight(user, typed || " ");

    expect(await inDialog().findByText(/^Nhập số lớn hơn 0 và nhỏ hơn 1000/)).toBeInTheDocument();
    expect(current()?.weightKg).toBe(4.5);
  });

  it("changed by someone else is shown before another try", async () => {
    const { user } = openApp(PAGE);
    await user.click(await screen.findByRole("button", { name: "Sửa cân nặng" }));
    Object.assign(current() ?? {}, { weightKg: 5, version: 1 });
    await saveWeight(user, "6");
    await user.click(await inDialog().findByRole("button", { name: "Xem dữ liệu hiện tại" }));

    expect(await screen.findByText("5 kg")).toBeVisible();
  });
});

describe("The Services performed", () => {
  it("are found by name or by Service Category, and added", async () => {
    const { user } = openApp(PAGE);
    await chooseService(user, "khám bệnh", /^Khám tổng quát · 150\.000/);
    await add(user);

    expect(await (await services()).findByText("Khám tổng quát")).toBeVisible();
    await dialogIsGone();
    await chooseService(user, "tắm", /^Tắm sấy · giá theo cân nặng$/);
    await add(user);
    await waitFor(() => {
      expect(screen.getAllByText("Tắm sấy")).toHaveLength(2);
    });
  });

  it("by Weight Tier wait for the weight", async () => {
    Object.assign(current() ?? {}, { weightKg: null });
    api.db.servicesPerformed = [];
    const { user } = openApp(PAGE);
    expect(await screen.findByText("Chưa có dịch vụ nào.")).toBeVisible();
    await chooseService(user, "tắm", /^Tắm sấy · cần ghi cân nặng trước$/);
    await add(user);

    expect(await inDialog().findByText("Chọn dịch vụ.")).toBeInTheDocument();
    expect(api.db.servicesPerformed).toEqual([]);
  });

  it("explain when an Anesthesia Consent is missing", async () => {
    const { user } = openApp(PAGE);
    await chooseService(user, "vôi", new RegExp(`^${teethCleaning.name}`));
    await add(user);

    expect(await inDialog().findByText(/giấy đồng ý gây mê/)).toBeInTheDocument();
  });

  it("are not added twice when the answer got lost", async () => {
    const { user } = openApp(PAGE);
    await chooseService(user, "tắm", /^Tắm sấy/);
    api.server.use(
      http.post(
        SERVICES,
        () => {
          api.db.servicesPerformed.push(servicePerformed("s2", bath, "v1", 200_000));
          return HttpResponse.error();
        },
        { once: true },
      ),
    );
    await add(user);
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));

    await dialogIsGone();
    expect(await (await services()).findAllByText("Tắm sấy")).toHaveLength(2);
    expect(api.countOf("POST /api/v1/visits/v1/services")).toBe(1);
  });

  it("can be added again once the one that was there turns out to be the only one", async () => {
    const { user } = openApp(PAGE);
    await chooseService(user, "tắm", /^Tắm sấy/);
    api.server.use(http.post(SERVICES, () => HttpResponse.error(), { once: true }));
    await add(user);
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));

    expect(await inDialog().findByText(/^Thay đổi chưa được lưu/)).toBeVisible();
  });

  it("are removed, except one that came with another record", async () => {
    api.db.servicesPerformed.push(
      servicePerformed("s2", consultation, "v1", 100_000, {
        addedByHand: false,
        listPrice: 150_000,
        priceOverrideReason: "Khách quen",
      }),
    );
    const { user } = openApp(PAGE);
    await user.click(await screen.findByRole("button", { name: "Xóa dịch vụ Tắm sấy" }));
    await user.click(inDialog().getByRole("button", { name: "Xóa" }));

    await dialogIsGone();
    const rows = await services();
    expect(await rows.findByText(/Lý do: Khách quen/)).toBeVisible();
    expect(rows.queryByText("Tắm sấy")).not.toBeInTheDocument();
    expect(rows.getByText("Đi kèm hồ sơ khác, không xóa riêng được")).toBeVisible();
    expect(rows.queryByRole("button", { name: /^Xóa/ })).not.toBeInTheDocument();
  });

  it("load again after a failure", async () => {
    api.server.use(http.get(SERVICES, () => refuse(503, "unavailable"), { once: true }));
    const { user } = openApp(PAGE);
    await user.click(await (await services()).findByRole("button", { name: "Thử lại" }));

    expect(await (await services()).findByText("Tắm sấy")).toBeVisible();
  });
});

describe("Completing a Visit", () => {
  it("needs the weight first", async () => {
    Object.assign(current() ?? {}, { weightKg: null });
    openApp(PAGE);

    expect(await screen.findByRole("button", { name: "Hoàn tất lượt khám" })).toBeDisabled();
    expect(screen.getByText("Ghi cân nặng trước khi hoàn tất.")).toBeVisible();
  });

  it("asks first, and then opens the Invoice, which opens from the Visit again", async () => {
    const { user, address } = openApp(PAGE);
    await user.click(await screen.findByRole("button", { name: "Hoàn tất lượt khám" }));
    expect(inDialog().getByText(/Không thể hoàn tác/)).toBeVisible();
    await user.click(inDialog().getByRole("button", { name: "Hoàn tất lượt khám" }));

    expect(await screen.findByRole("heading", { name: "Hóa đơn" })).toBeVisible();
    expect(address()).toBe(`${PAGE}/invoice`);
    expect(await screen.findByRole("cell", { name: "Tắm sấy" })).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Về lượt khám/ }));
    expect(await screen.findByText("Đã hoàn tất")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Sửa cân nặng" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Xem hóa đơn" }));
    expect(address()).toBe(`${PAGE}/invoice`);
  });

  it("explains that a Surgery is not finished", async () => {
    const { user } = openApp(PAGE);
    await user.click(await screen.findByRole("button", { name: "Hoàn tất lượt khám" }));
    api.server.use(
      http.post("*/api/v1/visits/v1/complete", () => refuse(409, "surgery-not-finished")),
    );
    await user.click(inDialog().getByRole("button", { name: "Hoàn tất lượt khám" }));

    expect(await inDialog().findByText(/^Còn ca phẫu thuật chưa kết thúc/)).toBeVisible();
    expect(current()?.state).toBe("OPEN");
  });
});

describe("Starting a Visit without an Appointment", () => {
  const start = async (user: User) => {
    await user.click(await screen.findByRole("button", { name: "Bắt đầu lượt khám" }));
    await user.click(inDialog().getByRole("combobox", { name: "Bác sĩ" }));
    await user.click(await screen.findByTitle(veterinarian.username));
  };

  it("opens the Visit, which can be an emergency", async () => {
    const { user, address } = openApp(`/pets/${mochi.id}`);
    await start(user);
    await user.click(inDialog().getByRole("checkbox", { name: "Cấp cứu" }));
    await user.click(inDialog().getByRole("button", { name: "Bắt đầu" }));

    expect(await screen.findByRole("heading", { name: "Lượt khám" })).toBeVisible();
    expect(await screen.findByText("Cấp cứu")).toBeVisible();
    expect(address()).toBe(`/pets/${mochi.id}/visits/id-of-new`);
    expect(api.db.visits.at(-1)).toMatchObject({ emergency: true, appointmentId: null });
  });

  it("is not sent twice when the answer got lost", async () => {
    api.db.visits = [];
    const { user, address } = openApp(`/pets/${mochi.id}`);
    await start(user);
    api.server.use(
      http.post(
        "*/api/v1/clinics/:id/visits",
        () => {
          api.db.visits.push(visit("v9", mochi));
          return HttpResponse.error();
        },
        { once: true },
      ),
    );
    await user.click(inDialog().getByRole("button", { name: "Bắt đầu" }));
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));

    await waitFor(() => {
      expect(address()).toBe(`/pets/${mochi.id}/visits/v9`);
    });
    expect(api.countOf("POST /api/v1/clinics/c1/visits")).toBe(1);
  });

  it("is not sent again before it was looked for, whatever submits the form", async () => {
    const { user } = openApp(`/pets/${mochi.id}`);
    await start(user);
    api.server.use(http.post("*/api/v1/clinics/:id/visits", () => HttpResponse.error()));
    await user.click(inDialog().getByRole("button", { name: "Bắt đầu" }));
    await inDialog().findByRole("button", { name: "Kiểm tra lại" });
    // The form has no button to send it now, and a single text field, with which a browser may still submit it.
    fireEvent.submit(inDialog().getByRole("checkbox").closest("form") as HTMLFormElement);
    await arrived();

    expect(api.countOf("POST /api/v1/clinics/c1/visits")).toBe(1);
    expect(inDialog().getByRole("button", { name: "Kiểm tra lại" })).toBeVisible();
  });
});
