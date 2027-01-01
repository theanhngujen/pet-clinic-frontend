import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { holdAnswers } from "@/testing/answers";
import { admin, api, CORRELATION_ID, hoa, lan, refuse, withoutName } from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

const EDITS = `PUT /api/v1/customers/${hoa.id}`;
const NUMBER_CHANGES = `POST /api/v1/customers/${hoa.id}/change-phone-number`;
const EDIT = { name: "Sửa thông tin" };
const CHANGE_NUMBER = { name: "Đổi số điện thoại" };
const SAVE = { name: /Lưu$/ };
const RELOAD = { name: "Xem dữ liệu hiện tại" };
const OUTDATED = /^Dữ liệu đã thay đổi từ khi bạn mở/;

const dialog = () => screen.queryByRole("dialog");
const details = () => screen.findByRole("region", { name: "Thông tin liên hệ" });
const inDialog = () => within(screen.getByRole("dialog"));

async function open(button: { name: string }, customer = hoa) {
  const app = openApp(`/customers/${customer.id}`);
  await app.user.click(await screen.findByRole("button", button));
  await screen.findByRole("dialog");
  return app;
}

async function retype(user: ReturnType<typeof openApp>["user"], label: string, text: string) {
  const field = inDialog().getByLabelText(label);
  await user.clear(field);
  if (text) {
    await user.type(field, text);
  }
}

const stored = (id = hoa.id) => api.db.customers.find((one) => one.id === id);

beforeEach(() => {
  api.signedInAs = lan;
});

describe("Editing the details of a Customer", () => {
  it("starts from the current details, saves the new ones and shows them", async () => {
    const { user } = await open(EDIT);
    expect(inDialog().getByLabelText("Họ và tên")).toHaveValue("Nguyễn Thị Hoa");
    expect(inDialog().getByLabelText("Email")).toHaveValue("hoa@example.com");
    expect(inDialog().getByLabelText("Địa chỉ")).toHaveValue("12 Nguyễn Huệ");
    await retype(user, "Họ và tên", "  Nguyễn Thị Hoa Mai ");
    await user.click(inDialog().getByRole("button", SAVE));

    expect(await within(await details()).findByText("Nguyễn Thị Hoa Mai")).toBeVisible();
    await waitFor(() => {
      expect(dialog()).not.toBeInTheDocument();
    });
    expect(stored()).toMatchObject({ name: "Nguyễn Thị Hoa Mai", email: hoa.email, version: 1 });
  });

  it("removes an email and an address that were emptied", async () => {
    const { user } = await open(EDIT);
    await retype(user, "Email", "");
    await retype(user, "Địa chỉ", "");
    await user.click(inDialog().getByRole("button", SAVE));

    await waitFor(() => {
      expect(stored()).toMatchObject({ email: null, address: null });
    });
    expect(within(await details()).queryByText("Email")).not.toBeInTheDocument();
  });

  it("does not send a blank name or an email that is none", async () => {
    const { user } = await open(EDIT);
    await retype(user, "Họ và tên", "   ");
    await retype(user, "Email", "hoa");
    await user.click(inDialog().getByRole("button", SAVE));

    await waitFor(() => {
      expect(inDialog().getByLabelText("Họ và tên")).toHaveAccessibleDescription("Nhập họ và tên.");
      expect(inDialog().getByLabelText("Email")).toHaveAccessibleDescription("Email không hợp lệ.");
    });
    expect(api.countOf(EDITS)).toBe(0);
  });

  it("limits each field to what the API stores", async () => {
    await open(EDIT);
    expect(inDialog().getByLabelText("Họ và tên")).toHaveAttribute("maxlength", "200");
    expect(inDialog().getByLabelText("Email")).toHaveAttribute("maxlength", "254");
    expect(inDialog().getByLabelText("Địa chỉ")).toHaveAttribute("maxlength", "500");
  });

  it("shows a refused field beside it and keeps the draft", async () => {
    api.server.use(
      http.put("*/api/v1/customers/:id", () => refuse(400, "validation-failed", ["email"])),
    );
    const { user } = await open(EDIT);
    await retype(user, "Email", "hoa.mai@example.com");
    await user.click(inDialog().getByRole("button", SAVE));

    await waitFor(() => {
      expect(inDialog().getByLabelText("Email")).toHaveAccessibleDescription(
        "Giá trị này không hợp lệ.",
      );
    });
    expect(inDialog().getByLabelText("Email")).toHaveValue("hoa.mai@example.com");
  });

  it("sends one request while it saves", async () => {
    const { released, release } = holdAnswers();
    api.server.use(
      http.put("*/api/v1/customers/:id", async () => {
        await released;
        return HttpResponse.json({ ...hoa, version: 1 });
      }),
    );
    const { user } = await open(EDIT);
    await user.type(inDialog().getByLabelText("Họ và tên"), "{Enter}{Enter}");
    await user.keyboard("{Escape}");
    expect(dialog()).toBeInTheDocument();
    release();

    await waitFor(() => {
      expect(dialog()).not.toBeInTheDocument();
    });
    expect(api.countOf(EDITS)).toBe(1);
  });

  it("shows the current details first when a colleague changed the Customer", async () => {
    const { user } = await open(EDIT);
    Object.assign(stored() ?? {}, { address: "99 Hai Bà Trưng", version: 5 });
    await retype(user, "Họ và tên", "Hoa");
    await user.click(inDialog().getByRole("button", SAVE));

    expect(await inDialog().findByText(OUTDATED)).toBeVisible();
    expect(inDialog().queryByRole("button", SAVE)).not.toBeInTheDocument();
    await user.click(inDialog().getByRole("button", RELOAD));

    expect(await screen.findByText("99 Hai Bà Trưng")).toBeVisible();
    expect(screen.getByText("Nguyễn Thị Hoa")).toBeVisible();
    await user.click(screen.getByRole("button", EDIT));
    await retype(user, "Họ và tên", "Hoa");
    await user.click(inDialog().getByRole("button", SAVE));
    await waitFor(() => {
      expect(stored()).toMatchObject({ name: "Hoa", address: "99 Hai Bà Trưng", version: 6 });
    });
  });

  it("keeps the draft when nobody knows whether it was saved", async () => {
    api.server.use(http.put("*/api/v1/customers/:id", () => refuse(503, "service-unavailable")));
    const { user } = await open(EDIT);
    await retype(user, "Họ và tên", "Hoa");
    await user.click(inDialog().getByRole("button", SAVE));

    expect(await inDialog().findByText(/^Chưa xác định được kết quả/)).toBeVisible();
    expect(inDialog().getByText(`Mã hỗ trợ: ${CORRELATION_ID}`)).toBeVisible();
    expect(inDialog().getByLabelText("Họ và tên")).toHaveValue("Hoa");
    api.server.resetHandlers();
    await user.click(inDialog().getByRole("button", SAVE));
    await waitFor(() => {
      expect(stored()?.name).toBe("Hoa");
    });
  });

  it("leaves no old details in the lookup", async () => {
    const { user } = openApp("/customers");
    await user.type(await screen.findByLabelText("Số điện thoại"), "0912345678{Enter}");
    await user.click(await screen.findByRole("button", { name: "Mở hồ sơ" }));
    await user.click(await screen.findByRole("button", EDIT));
    await retype(user, "Họ và tên", "Hoa Mai");
    await user.click(inDialog().getByRole("button", SAVE));
    await screen.findByText("Hoa Mai");
    await user.click(screen.getByRole("link", { name: /Về tra cứu/ }));

    expect(await screen.findByText("Hoa Mai")).toBeVisible();
    expect(screen.queryByText("Nguyễn Thị Hoa")).not.toBeInTheDocument();
  });
});

describe("Changing the phone number of a Customer", () => {
  it("warns what it does, then shows the new number here and in the lookup", async () => {
    const { user } = openApp("/customers");
    await user.type(await screen.findByLabelText("Số điện thoại"), "0912345678{Enter}");
    await user.click(await screen.findByRole("button", { name: "Mở hồ sơ" }));
    await user.click(await screen.findByRole("button", CHANGE_NUMBER));
    expect(inDialog().getByText(/chưa từng có thú cưng/)).toBeVisible();
    expect(inDialog().queryByText(/tài khoản ứng dụng bị đóng/)).not.toBeInTheDocument();
    await user.type(inDialog().getByLabelText("Số điện thoại mới"), "0903 000 222{Enter}");

    expect(await screen.findByText("0903 000 222")).toBeVisible();
    await user.click(screen.getByRole("link", { name: /Về tra cứu/ }));
    expect(await screen.findByLabelText("Số điện thoại")).toHaveValue("0903 000 222");
    expect(screen.queryByText("0912 345 678")).not.toBeInTheDocument();
  });

  it("says that the Customer Account is closed when there is one", async () => {
    await open(CHANGE_NUMBER, withoutName);

    expect(inDialog().getByText(/tài khoản ứng dụng bị đóng/)).toBeVisible();
  });

  it("no longer finds the Customer whose number was taken over", async () => {
    const { user, goTo } = openApp("/customers");
    await user.type(await screen.findByLabelText("Số điện thoại"), "0987654321{Enter}");
    await screen.findByText("Chưa có tên");
    await goTo(`/customers/${hoa.id}`);
    await user.click(await screen.findByRole("button", CHANGE_NUMBER));
    await user.type(inDialog().getByLabelText("Số điện thoại mới"), "0987654321{Enter}");
    await screen.findByText("0987 654 321");
    await goTo("/customers");

    expect(await screen.findByLabelText("Số điện thoại")).toBeVisible();
    expect(screen.queryByText("Chưa có tên")).not.toBeInTheDocument();
    expect(stored(withoutName.id)).toBeUndefined();
  });

  it.each([
    ["0912345678", "Số điện thoại này thuộc về một khách hàng khác đã có thú cưng."],
    ["12", "Số điện thoại không hợp lệ. Kiểm tra số rồi thử lại."],
  ])("explains beside the field why %s is refused", async (number, message) => {
    const { user } = await open(CHANGE_NUMBER, withoutName);
    await user.type(inDialog().getByLabelText("Số điện thoại mới"), `${number}{Enter}`);

    await waitFor(() => {
      expect(inDialog().getByLabelText("Số điện thoại mới")).toHaveAccessibleDescription(message);
    });
    expect(inDialog().getByLabelText("Số điện thoại mới")).toHaveValue(number);
    expect(stored(withoutName.id)?.phoneNumber).toBe(withoutName.phoneNumber);
  });

  it("asks for a number before it sends anything", async () => {
    const { user } = await open(CHANGE_NUMBER);
    await user.click(inDialog().getByRole("button", CHANGE_NUMBER));

    await waitFor(() => {
      expect(inDialog().getByLabelText("Số điện thoại mới")).toHaveAccessibleDescription(
        "Nhập số điện thoại.",
      );
    });
    expect(api.countOf(NUMBER_CHANGES)).toBe(0);
  });
});

it("offers an Admin no change", async () => {
  api.signedInAs = admin;
  openApp(`/customers/${hoa.id}`);

  expect(await screen.findByText("Nguyễn Thị Hoa")).toBeVisible();
  expect(await screen.findByText("Mochi")).toBeVisible();
  expect(screen.queryByRole("button", EDIT)).not.toBeInTheDocument();
  expect(screen.queryByRole("button", CHANGE_NUMBER)).not.toBeInTheDocument();
});
