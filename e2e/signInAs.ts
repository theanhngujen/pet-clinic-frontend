import type { Page } from "@playwright/test";

export async function signInAs(
  page: Page,
  username: string,
  password = "mat-khau-thu",
): Promise<void> {
  await page.getByLabel("Tên đăng nhập").fill(username);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
}
