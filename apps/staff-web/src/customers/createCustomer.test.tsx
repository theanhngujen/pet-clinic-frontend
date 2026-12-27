import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { holdAnswers } from "../testing/answers";
import { api, CORRELATION_ID, lan, refuse } from "../testing/fakeApi";
import { openApp } from "../testing/openApp";

const NUMBER = "0903 000 111";
const NAME = "Trần Văn An";
const CUSTOMERS = "*/api/v1/customers";
const SAVES = "POST /api/v1/customers";
const SAVE = { name: /Lưu$/ };
const CREATE = { name: "Tạo khách hàng" };
const RECHECK = { name: "Kiểm tra lại" };
const OPEN_PROFILE = { name: "Mở hồ sơ" };

const nameField = () => screen.getByLabelText("Họ và tên");
const searchField = () => screen.getAllByLabelText("Số điện thoại")[0];
const form = () => screen.queryByRole("heading", CREATE);
const profile = () => screen.findByRole("heading", { name: "Hồ sơ khách hàng" });

/** Looks up a number that nobody has and opens the form for it. */
async function openForm() {
  const app = openApp("/customers");
  await app.user.type(await screen.findByLabelText("Số điện thoại"), `${NUMBER}{Enter}`);
  await app.user.click(await screen.findByRole("button", CREATE));
  return app;
}

/** Fails to save on the connection, after the API created the Customer or before. */
function loseTheAnswer({ afterCreating }: { afterCreating: boolean }): void {
  api.server.use(
    http.post(
      CUSTOMERS,
      () => {
        if (afterCreating) {
          api.create({ name: NAME, phoneNumber: NUMBER });
        }
        return HttpResponse.error();
      },
      { once: true },
    ),
  );
}

beforeEach(() => {
  api.signedInAs = lan;
});

describe("Creating a Customer", () => {
  it("opens for the number looked up, and Cancel goes back to the empty result", async () => {
    const { user } = await openForm();
    const [search, number] = screen.getAllByLabelText("Số điện thoại");
    expect(number).toHaveValue(NUMBER);
    expect(number).toHaveAttribute("readonly");
    expect(search).toHaveAttribute("readonly");
    expect(nameField()).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Hủy" }));
    expect(form()).not.toBeInTheDocument();
    expect(screen.getByText("Chưa tìm thấy khách hàng với số này.")).toBeVisible();
    expect(screen.getByRole("button", CREATE)).toHaveFocus();
    expect(api.lookups).toHaveLength(1);
  });

  it("asks for a new lookup after Change number", async () => {
    const { user } = await openForm();
    await user.click(screen.getByRole("button", { name: "Đổi số" }));

    expect(searchField()).toHaveFocus();
    expect(searchField()).toHaveValue(NUMBER);
    expect(screen.queryByRole("button", CREATE)).not.toBeInTheDocument();
    await user.keyboard("{Backspace}2{Enter}");
    await user.click(await screen.findByRole("button", CREATE));
    expect(screen.getAllByLabelText("Số điện thoại")[1]).toHaveValue("0903 000 112");
  });

  it("requires a name, then saves once and opens the new profile", async () => {
    const { user, address } = await openForm();
    await user.type(nameField(), "   ");
    await user.click(screen.getByRole("button", SAVE));
    expect(await screen.findByText("Nhập họ và tên.")).toBeInTheDocument();
    await waitFor(() => {
      expect(nameField()).toHaveFocus();
    });
    expect(api.countOf(SAVES)).toBe(0);

    const { released, release } = holdAnswers();
    api.server.use(
      http.post(CUSTOMERS, async () => {
        await released;
        return undefined;
      }),
    );
    await user.clear(nameField());
    await user.type(nameField(), `${NAME}{Enter}`);
    expect(await screen.findByRole("button", { name: /Đang lưu…/ })).toBeVisible();
    await user.type(nameField(), "{Enter}{Enter}");
    release();

    expect(await profile()).toBeVisible();
    expect(screen.getByText("Đã tạo khách hàng.")).toBeVisible();
    expect(await screen.findByText(NAME)).toBeVisible();
    expect(address()).toBe("/customers/id-of-new");
    expect(api.saves).toEqual([{ name: NAME, phoneNumber: NUMBER }]);
    expect(api.countOf(SAVES)).toBe(1);

    await user.click(screen.getByRole("link", { name: /Về tra cứu/ }));
    expect(await screen.findByRole("button", OPEN_PROFILE)).toBeVisible();
    expect(screen.getByText(NAME)).toBeVisible();
    expect(screen.getByLabelText("Số điện thoại")).toHaveValue(NUMBER);
    expect(api.lookups).toHaveLength(1);
  });

  it("shows the Customer who has the number already, without another save", async () => {
    api.server.use(
      http.post(CUSTOMERS, () => {
        api.create({ name: "Trần An", phoneNumber: NUMBER });
        return refuse(409, "duplicate-phone");
      }),
    );
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);

    expect(await screen.findByText(/^Số điện thoại này đã được đăng ký/)).toBeVisible();
    expect(screen.getByText("Trần An")).toBeVisible();
    expect(form()).not.toBeInTheDocument();
    expect(screen.getByRole("button", OPEN_PROFILE)).toHaveFocus();
    expect(api.lookups).toEqual([NUMBER, NUMBER]);
    expect(api.countOf(SAVES)).toBe(1);
  });

  it("shows a name that the API refuses next to the field and keeps it", async () => {
    api.server.use(http.post(CUSTOMERS, () => refuse(400, "validation-failed", ["name"])));
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);

    expect(await screen.findByText("Họ và tên không hợp lệ.")).toBeInTheDocument();
    expect(nameField()).toHaveValue(NAME);
    expect(screen.getByRole("button", SAVE)).toBeEnabled();
  });

  it("sends a number that the API refuses back to Change number", async () => {
    api.server.use(http.post(CUSTOMERS, () => refuse(400, "invalid-phone-number")));
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);

    expect(await screen.findByText(/Chọn Đổi số để sửa/)).toBeInTheDocument();
    expect(screen.getByRole("button", SAVE)).toBeDisabled();
    expect(screen.getByRole("button", { name: "Đổi số" })).toBeEnabled();
  });

  it("says when the API refuses the save as a whole", async () => {
    api.server.use(http.post(CUSTOMERS, () => refuse(403, "access-denied"), { once: true }));
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);

    expect(await screen.findByText("Không thể lưu.")).toBeVisible();
    expect(screen.getByText(`Mã hỗ trợ: ${CORRELATION_ID}`)).toBeVisible();
    await user.click(screen.getByRole("button", SAVE));
    expect(await profile()).toBeVisible();
  });

  it("does not leave the page the person went to while the save was pending", async () => {
    const { released, release } = holdAnswers();
    api.server.use(
      http.post(CUSTOMERS, async () => {
        await released;
        return undefined;
      }),
    );
    const app = await openForm();
    await app.user.type(nameField(), `${NAME}{Enter}`);
    await app.goTo("/customers/id-of-hoa");
    release();
    await waitFor(() => {
      expect(app.store.getState().customerLookup.draft).toBeNull();
    });

    expect(await screen.findByText("Nguyễn Thị Hoa")).toBeVisible();
    expect(app.address()).toBe("/customers/id-of-hoa");
    await app.goBack();
    expect(await screen.findByText(NAME)).toBeVisible();
  });

  it("finishes the save after the access token expired", async () => {
    const { user } = await openForm();
    await user.type(nameField(), NAME);
    api.expireAccessTokens();
    await user.click(screen.getByRole("button", SAVE));

    expect(await profile()).toBeVisible();
    expect(api.saves).toHaveLength(1);
  });
});

describe("After a save with an unknown outcome", () => {
  it("keeps the draft, and shows the Customer when the save did succeed", async () => {
    loseTheAnswer({ afterCreating: true });
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);

    expect(await screen.findByText(/^Chưa xác định được kết quả lưu/)).toBeVisible();
    expect(nameField()).toHaveValue(NAME);
    expect(screen.queryByRole("button", SAVE)).not.toBeInTheDocument();
    expect(screen.getByRole("button", RECHECK)).toHaveFocus();
    await user.click(screen.getByRole("button", RECHECK));

    expect(await screen.findByText("Đã tìm thấy hồ sơ cho số điện thoại này.")).toBeVisible();
    expect(screen.getByRole("button", OPEN_PROFILE)).toBeVisible();
    expect(api.countOf(SAVES)).toBe(1);
  });

  it("offers Save again only once a lookup proves the number free", async () => {
    loseTheAnswer({ afterCreating: false });
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);
    await screen.findByText(/^Chưa xác định được kết quả lưu/);

    api.server.use(http.get(CUSTOMERS, () => HttpResponse.error(), { once: true }));
    await user.click(screen.getByRole("button", RECHECK));
    expect(await screen.findByText(/^Chưa kiểm tra được số điện thoại/)).toBeVisible();
    expect(nameField()).toHaveValue(NAME);
    expect(screen.queryByRole("button", SAVE)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", RECHECK));
    expect(await screen.findByText(/^Số điện thoại vẫn chưa có hồ sơ/)).toBeVisible();
    expect(screen.getByRole("button", SAVE)).toHaveFocus();
    expect(nameField()).toHaveValue(NAME);
    expect(api.countOf(SAVES)).toBe(1);
    await user.click(screen.getByRole("button", SAVE));
    expect(await profile()).toBeVisible();
    expect(api.saves).toEqual([{ name: NAME, phoneNumber: NUMBER }]);
  });

  it("treats a service error and an unreadable answer as unknown too", async () => {
    api.server.use(
      http.post(CUSTOMERS, () => refuse(500, "internal-error"), { once: true }),
      http.post(CUSTOMERS, () => new HttpResponse("<html>", { status: 201 })),
    );
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);
    await user.click(await screen.findByRole("button", RECHECK));
    await user.click(await screen.findByRole("button", SAVE));

    expect(await screen.findByRole("button", RECHECK)).toBeVisible();
    expect(nameField()).toHaveValue(NAME);
  });

  it("does not fall back to the old empty result when the form is cancelled", async () => {
    loseTheAnswer({ afterCreating: true });
    const { user } = await openForm();
    await user.type(nameField(), `${NAME}{Enter}`);
    await screen.findByRole("button", RECHECK);
    await user.click(screen.getByRole("button", { name: "Hủy" }));

    expect(form()).not.toBeInTheDocument();
    expect(screen.queryByRole("button", CREATE)).not.toBeInTheDocument();
    expect(searchField()).toHaveFocus();
  });

  it("keeps the draft while the person looks at another page", async () => {
    loseTheAnswer({ afterCreating: false });
    const app = await openForm();
    await app.user.type(nameField(), `${NAME}{Enter}`);
    await screen.findByRole("button", RECHECK);
    await app.goTo("/customers/id-of-hoa");
    await profile();
    await app.goBack();

    expect(await screen.findByRole("button", RECHECK)).toBeVisible();
    expect(nameField()).toHaveValue(NAME);
  });
});
