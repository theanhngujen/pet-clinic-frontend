import { randomInt } from "node:crypto";
import { expect } from "@playwright/test";
import { signInAs } from "../e2e/signInAs";
import { randomPhoneNumber, test } from "./fixtures";

/** The smallest PNG there is: one transparent pixel. */
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

const randomMicrochipNumber = () =>
  `900${String(randomInt(1e6)).padStart(6, "0")}${String(randomInt(1e6)).padStart(6, "0")}`;

test("a Pet is added, gets a photo and a Microchip, and is found by its number", async ({
  page,
  frontDesk,
  createCustomer,
}) => {
  const number = randomPhoneNumber();
  const wrong = randomMicrochipNumber();
  const right = randomMicrochipNumber();
  const dialog = page.getByRole("dialog");
  await createCustomer(number);
  await page.goto("/customers");
  await signInAs(page, frontDesk.username, frontDesk.password);
  await page.getByLabel("Số điện thoại").fill(number);
  await page.getByRole("button", { name: "Tìm khách" }).click();
  await page.getByRole("button", { name: "Mở hồ sơ" }).click();

  await page.getByRole("button", { name: "Thêm thú cưng" }).click();
  await dialog.getByLabel("Tên").fill("Mochi");
  await dialog.getByText("Chó", { exact: true }).click();
  await dialog.getByLabel("Ngày sinh").fill("12/04/2023");
  await dialog.getByLabel("Ngày sinh").press("Enter");
  await dialog.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("heading", { name: "Hồ sơ thú cưng" })).toBeVisible();
  await expect(page.getByText("12/04/2023")).toBeVisible();
  await expect(page.getByText("Chưa có lượt khám nào.")).toBeVisible();

  await page.getByRole("button", { name: "Thêm ảnh" }).click();
  await dialog
    .getByLabel("Tệp ảnh")
    .setInputFiles({ name: "mochi.png", mimeType: "image/png", buffer: PIXEL });
  await dialog.getByRole("button", { name: "Tải ảnh lên" }).click();
  await expect(dialog).toBeHidden();
  // The browser really shows what the storage returns.
  await expect
    .poll(() =>
      page
        .getByRole("img", { name: "Ảnh của Mochi" })
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBe(1);

  await page.getByRole("button", { name: "Ghi nhận microchip" }).click();
  await dialog.getByLabel("Số microchip").fill(wrong);
  await dialog.getByRole("button", { name: "Lưu" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Sửa số microchip" }).click();
  await dialog.getByLabel("Số đúng").fill(right);
  await dialog.getByLabel("Lý do sửa").fill("Đọc nhầm");
  await dialog.getByRole("button", { name: "Lưu" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("region", { name: "Số trước đây" })).toContainText(wrong);

  await page.goto("/customers");
  await page.getByLabel("Số microchip").fill(right);
  await page.getByRole("button", { name: "Tìm thú cưng" }).click();
  await page.getByRole("link", { name: "Mochi" }).click();
  await page.getByRole("button", { name: "Ghi nhận không còn nuôi" }).click();
  await dialog.getByRole("button", { name: "Ghi nhận không còn nuôi" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Về hồ sơ khách hàng" }).click();
  await expect(page.getByText("Khách hàng chưa có thú cưng nào.")).toBeVisible();
});
