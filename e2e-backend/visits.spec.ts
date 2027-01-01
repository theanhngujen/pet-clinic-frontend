import { expect, type Page } from "@playwright/test";
import { signInAs } from "../e2e/signInAs";
import { randomPhoneNumber, test } from "./fixtures";

const dialog = (page: Page) => page.getByRole("dialog");

async function addService(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: "Thêm dịch vụ" }).click();
  await dialog(page).getByLabel("Dịch vụ").fill(name);
  await page.getByTitle(name).click();
  await dialog(page).getByRole("button", { name: "Thêm" }).click();
}

test("a walk-in is weighed, gets Services and an Invoice", async ({
  page,
  frontDesk,
  createCustomer,
  services,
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

  await page.getByRole("button", { name: "Bắt đầu lượt khám" }).click();
  await dialog(page).getByLabel("Bác sĩ").fill(veterinarian.username);
  await page.getByTitle(veterinarian.username).click();
  await dialog(page).getByText("Cấp cứu").click();
  await dialog(page).getByRole("button", { name: "Bắt đầu" }).click();
  await expect(page.getByRole("button", { name: "Hoàn tất lượt khám" })).toBeDisabled();

  await page.getByRole("button", { name: "Ghi cân nặng" }).click();
  await dialog(page).getByLabel("Cân nặng").fill("4,5");
  await dialog(page).getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("4,5 kg")).toBeVisible();

  await addService(page, services.byWeight.name);
  await expect(page.getByRole("cell", { name: "200.000" })).toBeVisible();
  await page.getByRole("button", { name: "Sửa cân nặng" }).click();
  await dialog(page).getByLabel("Cân nặng").fill("6,25");
  await dialog(page).getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("cell", { name: "300.000" })).toBeVisible();

  await addService(page, services.fixed.name);
  await page.getByRole("button", { name: `Xóa dịch vụ ${services.fixed.name}` }).click();
  await dialog(page).getByRole("button", { name: "Xóa" }).click();
  await expect(page.getByRole("cell", { name: services.fixed.name, exact: true })).toBeHidden();
  await addService(page, services.anesthetized.name);
  await expect(dialog(page).getByText(/giấy đồng ý gây mê/)).toBeVisible();
  await dialog(page).getByRole("button", { name: "Hủy" }).click();

  await page.getByRole("link", { name: "Lượt khám" }).click();
  await expect(page.getByRole("row", { name: /Mochi.*Cấp cứu/ })).toBeVisible();
  await page.getByRole("link", { name: "Mở lượt khám của Mochi" }).click();
  await page.getByRole("button", { name: "Hoàn tất lượt khám" }).click();
  await dialog(page).getByRole("button", { name: "Hoàn tất lượt khám" }).click();
  // The backend issues the Invoice after it answered, so the page may have to wait for it.
  await expect(page.getByText("Chưa thanh toán")).toBeVisible();
  await expect(page.getByRole("cell", { name: services.byWeight.name })).toBeVisible();
  await page.getByRole("link", { name: "Về lượt khám" }).click();
  await expect(page.getByText("Đã hoàn tất")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sửa cân nặng" })).toBeHidden();
});
