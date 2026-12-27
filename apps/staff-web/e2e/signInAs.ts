import type { Page } from "@playwright/test";

export async function signInAs(page: Page, username: string): Promise<void> {
  await page.getByLabel("Tên đăng nhập").fill(username);
  await page.getByLabel("Mật khẩu").fill("mat-khau-thu");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
}
