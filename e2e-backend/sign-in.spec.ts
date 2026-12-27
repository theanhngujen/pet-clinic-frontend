import { expect, type Page } from "@playwright/test";
import { signInAs } from "../e2e/signInAs";
import { test } from "./fixtures";

const signInForm = (page: Page) => page.getByRole("heading", { name: "Đăng nhập" });

test("a person signs in, stays signed in after a reload and switches user", async ({
  page,
  clinic,
  frontDesk,
}) => {
  const person = page.getByRole("banner").getByText(frontDesk.username, { exact: true });
  await page.goto("/customers");
  await signInAs(page, frontDesk.username, frontDesk.password);
  await expect(person).toBeVisible();
  await expect(page.getByText(`Nhân viên tiếp nhận · ${clinic.name}`)).toBeVisible();

  await page.reload();
  await expect(person).toBeVisible();
  await expect(page).toHaveURL("/customers");

  await page.getByRole("button", { name: "Đổi người dùng" }).click();
  await expect(signInForm(page)).toBeVisible();
  await page.reload();
  await expect(signInForm(page)).toBeVisible();
});

test("a wrong password shows the message for it", async ({ page, frontDesk }) => {
  await page.goto("/");
  await signInAs(page, frontDesk.username, "sai-mat-khau");
  await expect(page.getByRole("alert")).toHaveText("Tên đăng nhập hoặc mật khẩu không đúng.");
  await expect(signInForm(page)).toBeVisible();
});
