import { expect, type Page, test } from "@playwright/test";
import { answerAsApi } from "./fakeApi";

test.beforeEach(async ({ context }) => {
  await answerAsApi(context);
});

async function signInAs(page: Page, username: string): Promise<void> {
  await page.getByLabel("Tên đăng nhập").fill(username);
  await page.getByLabel("Mật khẩu").fill("mat-khau-thu");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
}

const signInForm = (page: Page) => page.getByRole("heading", { name: "Đăng nhập" });
const person = (page: Page, username: string) =>
  page.getByRole("banner").getByText(username, { exact: true });

test("a person signs in, stays signed in after a reload and switches user", async ({ page }) => {
  await page.goto("/customers");
  await signInAs(page, "lan");
  await expect(person(page, "lan")).toBeVisible();
  await expect(page.getByText("Nhân viên tiếp nhận · Pet Health Quận 1")).toBeVisible();

  await page.reload();
  await expect(person(page, "lan")).toBeVisible();
  await expect(page).toHaveURL("/customers");

  await page.getByRole("button", { name: "Đổi người dùng" }).click();
  await expect(signInForm(page)).toBeVisible();
  await expect(page.getByLabel("Tên đăng nhập")).toHaveValue("");
  await page.reload();
  await expect(signInForm(page)).toBeVisible();
});

test("every tab shows the person who signed in last", async ({ context, page }) => {
  const otherTab = await context.newPage();
  await page.goto("/");
  await otherTab.goto("/");
  await signInAs(page, "lan");
  await expect(person(otherTab, "lan")).toBeVisible();

  await otherTab.getByRole("button", { name: "Đổi người dùng" }).click();
  await expect(signInForm(page)).toBeVisible();
  await signInAs(otherTab, "minh");
  await expect(person(page, "minh")).toBeVisible();
  await expect(person(page, "lan")).toBeHidden();
});

test("the chosen language is kept for the next visit", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await page.reload();

  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await signInEnglish(page);
  await expect(page.getByRole("button", { name: "Switch user" })).toBeVisible();
});

async function signInEnglish(page: Page): Promise<void> {
  await page.getByLabel("Username").fill("lan");
  await page.getByLabel("Password").fill("mat-khau-thu");
  await page.getByRole("button", { name: "Sign in" }).click();
}
