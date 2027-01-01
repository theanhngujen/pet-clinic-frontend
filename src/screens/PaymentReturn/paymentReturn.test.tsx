import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { arrived } from "@/testing/answers";
import { api, lan } from "@/testing/fakeApi";
import { openApp, seeInHeader } from "@/testing/openApp";

const ADDRESS = "/payment-return?code=00&id=abc&cancel=false&status=PAID&orderCode=803347";

it("The page after the checkout page is public and repeats nothing that PayOS says", async () => {
  openApp(ADDRESS);

  expect(await screen.findByRole("heading", { name: "Bạn đã rời trang thanh toán" })).toBeVisible();
  expect(screen.getByText(/hãy mở lại ứng dụng/)).toBeVisible();
  expect(screen.queryByText(/803347|PAID|thành công/)).not.toBeInTheDocument();
  await arrived();
  expect(api.requests).toEqual([]);
});

it("The page after the checkout page stays when the staff sign out on another tab", async () => {
  api.signedInAs = lan;
  const staff = openApp("/");
  await seeInHeader("lan");
  const customer = openApp(ADDRESS);
  await staff.user.click(screen.getByRole("button", { name: "Đổi người dùng" }));
  await screen.findByLabelText("Tên đăng nhập");
  await arrived();

  expect(customer.address()).toBe(ADDRESS);
});
