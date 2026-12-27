import { expect, type Page, test } from "@playwright/test";
import { answerAsApi } from "./fakeApi";
import { signInAs } from "./signInAs";

test.beforeEach(async ({ context, page }) => {
  await answerAsApi(context);
  await page.goto("/customers");
  await signInAs(page, "lan");
});

const phoneNumber = (page: Page) => page.getByLabel("Số điện thoại");
const result = (page: Page) => page.getByRole("region", { name: "Kết quả tra cứu" });
const profile = (page: Page) => page.getByRole("heading", { name: "Hồ sơ khách hàng" });

test("Back in the browser returns from the profile to the result", async ({ page }) => {
  await phoneNumber(page).fill("0912345678");
  await phoneNumber(page).press("Enter");
  await expect(result(page)).toContainText("0912 345 678");
  await expect(page).toHaveURL("/customers");
  await page.getByRole("button", { name: "Mở hồ sơ" }).click();
  await expect(profile(page)).toBeVisible();
  await expect(page).toHaveURL("/customers/hoa");

  await page.goBack();
  await expect(phoneNumber(page)).toHaveValue("0912345678");
  await expect(result(page)).toContainText("Nguyễn Thị Hoa");
  await page.goForward();
  await expect(page.getByText("Nguyễn Thị Hoa")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Nguyễn Thị Hoa")).toBeVisible();
  await page.goBack();
  await expect(phoneNumber(page)).toHaveValue("");
  await expect(result(page)).toBeHidden();
});

test("a Customer created at the front desk is the result to come back to", async ({ page }) => {
  await phoneNumber(page).fill("0903000111");
  await page.getByRole("button", { name: "Tìm khách" }).click();
  await page.getByRole("button", { name: "Tạo khách hàng" }).click();
  await expect(page.getByLabel("Họ và tên")).toBeFocused();
  await page.keyboard.type("Trần Văn An");
  await page.keyboard.press("Enter");
  await expect(profile(page)).toBeVisible();
  await expect(page).toHaveURL("/customers/new");

  await page.goBack();
  await expect(result(page)).toContainText("Trần Văn An");
  await expect(phoneNumber(page)).toHaveValue("0903000111");
});
