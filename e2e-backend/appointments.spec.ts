import { expect, type Page } from "@playwright/test";
import { signInAs } from "../e2e/signInAs";
import { randomPhoneNumber, test } from "./fixtures";

const dialog = (page: Page) => page.getByRole("dialog");

/** Books the first Time Slot of tomorrow for the Pet that is on screen. */
async function bookTomorrow(page: Page, serviceCategory: string): Promise<void> {
  const tomorrow = new Date(Date.now() + 86_400_000).toLocaleDateString("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
  await page.getByRole("button", { name: /^Đặt lịch/ }).click();
  await dialog(page).getByLabel("Nhóm dịch vụ").fill(serviceCategory);
  await page.getByTitle(serviceCategory).click();
  await expect(dialog(page).getByTitle(serviceCategory)).toBeVisible();
  await dialog(page).getByLabel("Ngày hẹn").fill(tomorrow);
  await dialog(page).getByLabel("Ngày hẹn").press("Enter");
  await dialog(page).getByText("08:00").click();
  await dialog(page).getByRole("button", { name: "Đặt lịch" }).click();
  await expect(page.getByRole("heading", { name: "Lịch hẹn" })).toBeVisible();
}

test("an Appointment is booked, cancelled, booked again and checked in", async ({
  page,
  frontDesk,
  createCustomer,
  serviceCategory,
  veterinarian,
}) => {
  const number = randomPhoneNumber();
  await createCustomer(number);
  await page.goto("/customers");
  await signInAs(page, frontDesk.username, frontDesk.password);
  await page.getByLabel("Số điện thoại").fill(number);
  await page.getByRole("button", { name: "Tìm khách" }).click();
  await page.getByRole("button", { name: "Mở hồ sơ" }).click();
  await page.getByRole("button", { name: "Thêm thú cưng" }).click();
  await dialog(page).getByLabel("Tên").fill("Mochi");
  await dialog(page).getByText("Chó", { exact: true }).click();
  await dialog(page).getByRole("button", { name: "Lưu" }).click();

  await bookTomorrow(page, serviceCategory.name);
  await page.getByRole("button", { name: "Hủy lịch của Mochi lúc 08:00" }).click();
  await dialog(page).getByLabel("Lý do hủy").fill("Khách đổi ý");
  await dialog(page).getByRole("button", { name: "Hủy lịch" }).click();
  await expect(page.getByText("Lý do: Khách đổi ý")).toBeVisible();

  await page.getByRole("link", { name: "Mochi" }).click();
  await bookTomorrow(page, serviceCategory.name);
  await page.getByRole("button", { name: "Tiếp nhận Mochi lúc 08:00" }).click();
  await dialog(page).getByLabel("Bác sĩ").fill(veterinarian.username);
  await page.getByTitle(veterinarian.username).click();
  await dialog(page).getByRole("button", { name: "Tiếp nhận" }).click();
  await expect(page.getByRole("heading", { name: "Lượt khám", level: 1 })).toBeVisible();
  await expect(page.getByText("Đang khám")).toBeVisible();
});
