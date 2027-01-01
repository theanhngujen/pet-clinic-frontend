import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  admin,
  api,
  hoa,
  lan,
  miu,
  mochi,
  pet,
  refuse,
  veterinarian,
  visit,
} from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

const NUMBER = "900000000000002";
const inDialog = () => within(screen.getByRole("dialog"));
const panel = async (name: string) => within(await screen.findByRole("region", { name }));
const button = (name: string | RegExp) => ({ name });
const stored = (id: string) => api.db.pets.find((one) => one.id === id);

async function open(action: string, { id } = mochi) {
  const app = openApp(`/pets/${id}`);
  await app.user.click(await screen.findByRole("button", button(action)));
  await screen.findByRole("dialog");
  return app;
}

async function dialogClosed() {
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

async function describedBy(label: string, message: string) {
  await waitFor(() => {
    expect(inDialog().getByLabelText(label)).toHaveAccessibleDescription(
      new RegExp(message.replaceAll(".", "\\.")),
    );
  });
}

beforeEach(() => {
  api.signedInAs = lan;
});

describe("The profile of a Pet", () => {
  it("shows the details and leads back to the Customer", async () => {
    const { user, address } = openApp(`/pets/${mochi.id}`);

    const details = await panel("Mochi");
    expect(details.getByText("Chó")).toBeVisible();
    expect(details.getByText("Poodle")).toBeVisible();
    expect(details.getByText("Đực")).toBeVisible();
    expect(details.getByText("12/04/2023")).toBeVisible();
    expect(details.getByText("Chưa có ảnh")).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Về hồ sơ khách hàng/ }));
    expect(await screen.findByText("Nguyễn Thị Hoa")).toBeVisible();
    expect(address()).toBe(`/customers/${hoa.id}`);
  });

  it("shows the Vaccinations and Visits in Vietnamese time, latest first", async () => {
    api.db.visits.push(visit("id-of-open", mochi, { startedAt: "2026-12-31T03:00:00Z" }));
    openApp(`/pets/${mochi.id}`);

    const given = await panel("Tiêm phòng");
    expect(
      await given.findByRole("row", { name: "Rabisin 10/03/2026 Pet Health Quận 1 10/03/2027" }),
    ).toBeVisible();
    const visits = await panel("Các lượt khám");
    await visits.findByText("Khỏe mạnh");
    const [, first, second] = visits.getAllByRole("row");
    expect(first).toHaveTextContent("31/12/2026 10:00Pet Health Quận 1bacsiĐang khám");
    expect(second).toHaveTextContent("10/03/2026 01:00Pet Health Quận 1bacsiKhỏe mạnh");
  });

  it("does not name a due date that a later dose has replaced", async () => {
    api.db.vaccinations[mochi.id]?.forEach((one) => (one.superseded = true));
    openApp(`/pets/${mochi.id}`);

    expect(await screen.findByText("Đã tiêm mũi sau")).toBeVisible();
    expect(screen.queryByText("10/03/2027")).not.toBeInTheDocument();
  });

  it("says when there is no history, and when there is no such Pet", async () => {
    const { goTo } = openApp(`/pets/${miu.id}`);
    expect(await screen.findByText("Chưa có mũi tiêm nào.")).toBeVisible();
    expect(await screen.findByText("Chưa có lượt khám nào.")).toBeVisible();
    expect(screen.getByText("Chưa ghi nhận microchip.")).toBeVisible();
    await goTo("/pets/nobody");
    expect(await screen.findByText("Không tìm thấy hồ sơ thú cưng.")).toBeVisible();
    expect(screen.getByRole("link", { name: /Về tra cứu/ })).toBeVisible();
  });

  it("loads one part again when only that one failed", async () => {
    api.server.use(
      http.get("*/pets/:id/vaccinations", () => refuse(503, "unavailable"), { once: true }),
    );
    const { user } = openApp(`/pets/${mochi.id}`);
    const given = await panel("Tiêm phòng");
    await user.click(await given.findByRole("button", button("Thử lại")));

    expect(await given.findByText("Rabisin")).toBeVisible();
    expect(api.countOf(`GET /api/v1/pets/${mochi.id}`)).toBe(1);
  });

  it("offers an Admin no change, and is denied to a Veterinarian", async () => {
    api.signedInAs = admin;
    const { closeTab } = openApp(`/pets/${mochi.id}`);
    expect(await screen.findByText("Poodle")).toBeVisible();
    expect(within(screen.getByRole("main")).queryAllByRole("button")).toEqual([]);
    closeTab();

    api.signedInAs = veterinarian;
    openApp(`/pets/${mochi.id}`);
    expect(await screen.findByText("Bạn không có quyền truy cập trang Khách hàng.")).toBeVisible();
  });
});

describe("Adding and editing a Pet", () => {
  it("adds one to the Customer and opens its profile", async () => {
    const { user, address } = openApp(`/customers/${hoa.id}`);
    await user.click(await screen.findByRole("button", button("Thêm thú cưng")));
    await user.type(inDialog().getByLabelText("Tên"), "Bông");
    await user.click(inDialog().getByRole("button", button("Lưu")));
    expect(await inDialog().findByText("Chọn loài.")).toBeInTheDocument();
    await user.click(inDialog().getByRole("radio", { name: "Mèo" }));
    await user.click(inDialog().getByRole("button", button("Lưu")));

    expect(await screen.findByRole("region", { name: "Bông" })).toBeVisible();
    expect(address()).toBe("/pets/id-of-new");
    expect(stored("id-of-new")).toMatchObject({
      customerId: hoa.id,
      species: "CAT",
      breed: null,
      sex: null,
      dateOfBirth: null,
    });
  });

  it("changes the details, and removes what was emptied", async () => {
    const { user } = await open("Sửa thông tin");
    await user.clear(inDialog().getByLabelText("Giống"));
    await user.click(inDialog().getByRole("radio", { name: "Chưa rõ" }));
    const born = inDialog().getByLabelText("Ngày sinh");
    expect(born).toHaveValue("12/04/2023");
    await user.clear(born);
    await user.type(born, "1/5/2022{Enter}");
    await user.click(inDialog().getByRole("button", button("Lưu")));
    await dialogClosed();

    expect(await screen.findByText("01/05/2022")).toBeVisible();
    expect(stored(mochi.id)).toMatchObject({ breed: null, sex: null, dateOfBirth: "2022-05-01" });
  });

  it.each([
    ["Ghi nhận đã mất", "Đã mất", "DECEASED"],
    ["Ghi nhận không còn nuôi", "Không còn nuôi", "NO_LONGER_OWNED"],
  ])("%s only after a warning that names the Pet", async (action, tag, status) => {
    const { user } = await open(action);
    expect(inDialog().getByText(/^Mochi sẽ .* Không thể hoàn tác\.$/)).toBeVisible();
    expect(stored(mochi.id)?.status).toBe("ACTIVE");
    await user.click(inDialog().getByRole("button", button(action)));
    await dialogClosed();

    expect(await screen.findByText(tag)).toBeVisible();
    expect(stored(mochi.id)?.status).toBe(status);
    for (const gone of [action, "Sửa số microchip"]) {
      expect(screen.queryByRole("button", button(gone))).not.toBeInTheDocument();
    }
  });

  it("shows the Pet as it is after a refusal that is about the Pet", async () => {
    const { user } = await open("Ghi nhận đã mất");
    Object.assign(stored(mochi.id) ?? {}, { status: "NO_LONGER_OWNED" });
    await user.click(inDialog().getByRole("button", button("Ghi nhận đã mất")));
    expect(await inDialog().findByText(/^Thú cưng đã mất hoặc khách không còn nuôi/)).toBeVisible();
    await user.click(inDialog().getByRole("button", button("Hủy")));

    expect(await screen.findByText("Không còn nuôi")).toBeVisible();
  });
});

describe("The photo of a Pet", () => {
  const photo = (type = "image/png", size = 4) =>
    new File([new Uint8Array(size)], "mochi", { type });
  const choose = (file: File) =>
    fireEvent.change(inDialog().getByLabelText("Tệp ảnh"), { target: { files: [file] } });
  const upload = () => inDialog().getByRole("button", button("Tải ảnh lên"));

  it("goes to the storage without the access token, then shows on the profile", async () => {
    let sent: Request | undefined;
    api.server.events.on("request:start", ({ request }) => {
      if (request.url.includes("/photo-storage/")) {
        sent = request;
      }
    });
    const { user } = await open("Thêm ảnh");
    choose(photo());
    await user.click(upload());
    await dialogClosed();

    expect(await screen.findByRole("img", { name: "Ảnh của Mochi" })).toBeVisible();
    expect(sent?.headers.get("Content-Type")).toBe("image/png");
    expect(sent?.headers.get("Authorization")).toBeNull();
    expect(screen.getByRole("button", button("Đổi ảnh"))).toBeVisible();
  });

  it.each([
    ["a file of another type", photo("application/pdf"), "Chọn ảnh JPEG, PNG hoặc WebP."],
    ["a photo above 10 MB", photo("image/jpeg", 10_000_001), "Ảnh lớn hơn 10 MB."],
  ])("refuses %s before it sends anything", async (_, file, message) => {
    const { user } = await open("Thêm ảnh");
    choose(file);
    await user.click(upload());

    await describedBy("Tệp ảnh", message);
    expect(api.requests.filter((sent) => sent.includes("photo"))).toEqual([]);
  });

  it("can be sent again after a failed upload, which leaves the earlier photo", async () => {
    Object.assign(stored(mochi.id) ?? {}, { photoUrl: "data:image/png;base64,AAAA" });
    api.server.use(http.put("*/photo-storage/:id", () => HttpResponse.error(), { once: true }));
    const { user } = await open("Đổi ảnh");
    choose(photo());
    await user.click(upload());
    expect(await inDialog().findByText(/^Chưa xác định được kết quả/)).toBeVisible();
    expect(stored(mochi.id)?.photoUrl).toBe("data:image/png;base64,AAAA");
    await user.click(upload());
    await dialogClosed();

    expect(stored(mochi.id)?.photoUrl).toMatch(/^data:image\/svg/);
  });
});

describe("The Microchip of a Pet", () => {
  it("is recorded with its number and date", async () => {
    const { user } = await open("Ghi nhận microchip", miu);
    await user.type(inDialog().getByLabelText("Số microchip"), "900 000 000 000 002");
    await user.type(inDialog().getByLabelText("Ngày cấy"), "02/01/2025{Enter}");
    // Enter confirms the date only.
    expect(api.countOf(`POST /api/v1/pets/${miu.id}/microchip`)).toBe(0);
    await user.click(inDialog().getByRole("button", button("Lưu")));
    await dialogClosed();

    const chip = await panel("Microchip");
    expect(chip.getByText(NUMBER)).toBeVisible();
    expect(chip.getByText("02/01/2025")).toBeVisible();
    expect(stored(miu.id)?.microchip).toMatchObject({ number: NUMBER, implantedOn: "2025-01-02" });
  });

  it("does not send a number without exactly 15 digits", async () => {
    const { user } = await open("Ghi nhận microchip", miu);
    await user.type(inDialog().getByLabelText("Số microchip"), "12345678901234{Enter}");

    await describedBy("Số microchip", "Số microchip gồm đúng 15 chữ số.");
    expect(api.countOf(`POST /api/v1/pets/${miu.id}/microchip`)).toBe(0);
  });

  it("explains beside the field that another Pet has the number", async () => {
    const { user } = await open("Ghi nhận microchip", miu);
    await user.type(inDialog().getByLabelText("Số microchip"), "900000000000001{Enter}");

    await describedBy("Số microchip", "Một thú cưng khác đang có số microchip này.");
  });

  it("explains beside the date that it is in the future", async () => {
    api.server.use(
      http.post("*/pets/:id/microchip", () => refuse(400, "implantation-date-in-future")),
    );
    const { user } = await open("Ghi nhận microchip", miu);
    await user.type(inDialog().getByLabelText("Số microchip"), `${NUMBER}{Enter}`);

    await describedBy("Ngày cấy", "Ngày cấy không thể ở tương lai.");
  });

  it("is corrected with a reason, and the earlier number stays readable", async () => {
    const { user } = await open("Sửa số microchip");
    await user.type(inDialog().getByLabelText("Số đúng"), NUMBER);
    await user.click(inDialog().getByRole("button", button("Lưu")));
    await describedBy("Lý do sửa", "Nhập lý do.");
    await user.type(inDialog().getByLabelText("Lý do sửa"), "Đọc nhầm");
    await user.click(inDialog().getByRole("button", button("Lưu")));
    await dialogClosed();

    const earlier = await panel("Số trước đây");
    expect(earlier.getByRole("row", { name: /^900000000000001 .* lan Đọc nhầm$/ })).toBeVisible();
    expect((await panel("Microchip")).getByText(NUMBER)).toBeVisible();
  });

  it("finds the Pet from the page of the Customers, which keeps the result", async () => {
    api.db.pets.push(
      pet("id-of-old", {
        customerId: hoa.id,
        name: "Mực",
        species: "DOG",
        status: "DECEASED",
        microchip: mochi.microchip,
      }),
    );
    const { user, goBack } = openApp("/customers");
    const search = await panel("Tìm theo microchip");
    await user.type(search.getByLabelText("Số microchip"), "900000000000001{Enter}");
    expect(await search.findByRole("row", { name: /^Mực Đã mất/ })).toBeVisible();
    await user.click(search.getByRole("link", { name: "Mochi" }));
    expect(await screen.findByRole("region", { name: "Mochi" })).toBeVisible();
    await goBack();

    const again = await panel("Tìm theo microchip");
    expect(again.getByLabelText("Số microchip")).toHaveValue("900000000000001");
    expect(again.getByRole("link", { name: "Mochi" })).toBeVisible();
    await user.type(again.getByLabelText("Số microchip"), "{Backspace}2{Enter}");
    expect(await again.findByText("Chưa tìm thấy thú cưng với số microchip này.")).toBeVisible();
  });

  it("is found with what was changed since the search", async () => {
    const { user, goBack } = openApp("/customers");
    const search = await panel("Tìm theo microchip");
    await user.type(search.getByLabelText("Số microchip"), "900000000000001{Enter}");
    await user.click(await search.findByRole("link", { name: "Mochi" }));
    await user.click(await screen.findByRole("button", button("Ghi nhận đã mất")));
    await user.click(inDialog().getByRole("button", button("Ghi nhận đã mất")));
    await dialogClosed();
    await goBack();

    const again = await panel("Tìm theo microchip");
    expect(again.getByRole("row", { name: /^Mochi Đã mất/ })).toBeVisible();
  });

  it("is no longer found by a number that was corrected since the search", async () => {
    const { user, goBack } = openApp("/customers");
    const search = await panel("Tìm theo microchip");
    await user.type(search.getByLabelText("Số microchip"), "900000000000001{Enter}");
    await user.click(await search.findByRole("link", { name: "Mochi" }));
    await user.click(await screen.findByRole("button", button("Sửa số microchip")));
    await user.type(inDialog().getByLabelText("Số đúng"), NUMBER);
    await user.type(inDialog().getByLabelText("Lý do sửa"), "Đọc nhầm");
    await user.click(inDialog().getByRole("button", button("Lưu")));
    await dialogClosed();
    await goBack();

    const again = await panel("Tìm theo microchip");
    expect(again.getByText("Chưa tìm thấy thú cưng với số microchip này.")).toBeVisible();
  });
});
