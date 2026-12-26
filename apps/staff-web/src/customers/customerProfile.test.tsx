import { screen, within } from "@testing-library/react";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  admin,
  api,
  CORRELATION_ID,
  hoa,
  lan,
  refuse,
  veterinarian,
  withoutName,
} from "../testing/fakeApi";
import { openApp, signInAs } from "../testing/openApp";

const PROFILE = "*/api/v1/customers/:id";
const BACK = { name: /Về tra cứu/ };

const profile = () => screen.findByRole("heading", { name: "Hồ sơ khách hàng" });

beforeEach(() => {
  api.signedInAs = lan;
});

describe("The Customer profile", () => {
  it("opens from its address, and Back to lookup starts a blank lookup", async () => {
    const { user, address } = openApp(`/customers/${hoa.id}`);
    expect(await profile()).toBeVisible();
    expect(await screen.findByText("Nguyễn Thị Hoa")).toBeVisible();
    expect(screen.getByText("0912 345 678")).toBeVisible();
    expect(screen.getByText("hoa@example.com")).toBeVisible();
    expect(screen.getByText("12 Nguyễn Huệ")).toBeVisible();
    expect(screen.queryByText("Đã tạo khách hàng.")).not.toBeInTheDocument();

    await user.click(screen.getByRole("link", BACK));
    expect(await screen.findByLabelText("Số điện thoại")).toHaveValue("");
    expect(address()).toBe("/customers");
  });

  it("leaves out the contact details that are not known", async () => {
    api.signedInAs = admin;
    openApp(`/customers/${withoutName.id}`);

    expect(await screen.findByText("Chưa có tên")).toBeVisible();
    expect(screen.queryByText("Email")).not.toBeInTheDocument();
    expect(screen.queryByText("Địa chỉ")).not.toBeInTheDocument();
  });

  it("goes back to the result that led here", async () => {
    const { user } = openApp("/customers");
    await user.type(await screen.findByLabelText("Số điện thoại"), "0912345678{Enter}");
    await user.click(await screen.findByRole("button", { name: "Mở hồ sơ" }));
    await profile();
    await user.click(screen.getByRole("link", BACK));

    expect(await screen.findByLabelText("Số điện thoại")).toHaveValue("0912345678");
    const result = screen.getByRole("region", { name: "Kết quả tra cứu" });
    expect(within(result).getByText("Nguyễn Thị Hoa")).toBeVisible();
    expect(api.lookups).toHaveLength(1);
  });

  it("says when there is no such Customer", async () => {
    openApp("/customers/nobody");

    expect(await screen.findByText("Không tìm thấy hồ sơ khách hàng.")).toBeVisible();
    expect(screen.getByRole("link", BACK)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Thử lại" })).not.toBeInTheDocument();
  });

  it("loads again on request when the service failed", async () => {
    api.server.use(http.get(PROFILE, () => refuse(503, "service-unavailable"), { once: true }));
    const { user } = openApp(`/customers/${hoa.id}`);

    expect(await screen.findByText("Không thể tải hồ sơ.")).toBeVisible();
    expect(screen.getByText(`Mã hỗ trợ: ${CORRELATION_ID}`)).toBeVisible();
    expect(screen.getByRole("link", BACK)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Nguyễn Thị Hoa")).toBeVisible();
  });

  it("is what a signed-out person sees after they signed in at its address", async () => {
    api.signedInAs = undefined;
    const { user } = openApp(`/customers/${hoa.id}`);
    await signInAs(user, lan.username);

    expect(await screen.findByText("Nguyễn Thị Hoa")).toBeVisible();
  });

  it.each(["/customers", `/customers/${hoa.id}`])(
    "denies %s to a Veterinarian without asking the API",
    async (address) => {
      api.signedInAs = veterinarian;
      openApp(address);

      expect(
        await screen.findByText("Bạn không có quyền truy cập trang Khách hàng."),
      ).toBeVisible();
      expect(screen.queryByRole("menuitem", { name: /Khách hàng/ })).not.toBeInTheDocument();
      expect(api.requests.filter((sent) => sent.includes("/customers"))).toEqual([]);
    },
  );
});
