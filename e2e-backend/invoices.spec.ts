import { expect, type Page } from "@playwright/test";
import { signInAs } from "../e2e/signInAs";
import { test } from "./fixtures";

const dialog = (page: Page) => page.getByRole("dialog");
const revenue = (page: Page) => page.getByRole("region", { name: "Doanh thu trong ngày" });

test("an Invoice is corrected, paid in cash and refunded", async ({
  page,
  frontDesk,
  services,
  medicine,
  completeVisit,
}) => {
  const visit = await completeVisit();
  const invoicePage = `/pets/${visit.petId}/visits/${visit.id}/invoice`;
  await page.goto(invoicePage);
  await signInAs(page, frontDesk.username, frontDesk.password);
  await expect(page.getByText("200.000")).toBeVisible();

  await page.getByRole("button", { name: "Sửa hóa đơn" }).click();
  await dialog(page).getByRole("checkbox", { name: services.fixed.name }).uncheck();
  await dialog(page).getByLabel(`Số lượng ${medicine.name}`).fill("4");
  await dialog(page).getByLabel("Giảm giá", { exact: true }).fill("5.000");
  await dialog(page).getByLabel("Lý do giảm giá").fill("Chờ lâu");
  await dialog(page).getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Giảm giá (Chờ lâu)")).toBeVisible();
  await expect(page.getByRole("row", { name: services.fixed.name })).toContainText(
    "Không tính tiền",
  );

  // A line that was left out can be brought back.
  await page.getByRole("button", { name: "Sửa hóa đơn" }).click();
  await dialog(page).getByRole("checkbox", { name: services.fixed.name }).check();
  await dialog(page).getByRole("button", { name: "Lưu" }).click();
  await expect(dialog(page)).toBeHidden();

  await page.getByRole("button", { name: "Thu tiền mặt" }).click();
  await dialog(page)
    .getByRole("button", { name: /Đã nhận 165\.000/ })
    .click();
  await expect(page.getByText("Đã thanh toán")).toBeVisible();
  await page.getByRole("link", { name: "Hóa đơn" }).click();
  await expect(revenue(page).getByText("165.000")).toHaveCount(2);

  await page.getByRole("link", { name: "Mở hóa đơn của Mochi" }).click();
  await page.getByRole("button", { name: "Hoàn tiền" }).click();
  await dialog(page).getByLabel("Lý do hoàn tiền").fill("Thu nhầm");
  await dialog(page).getByText("Chuyển khoản", { exact: true }).click();
  await dialog(page).getByRole("button", { name: "Hoàn tiền" }).click();
  await expect(page.getByText("Đã hoàn tiền")).toBeVisible();
  await page.getByRole("link", { name: "Hóa đơn" }).click();
  await expect(page.getByRole("row", { name: /Mochi.*165\.000.*-165\.000/ })).toBeVisible();
  await expect(revenue(page).getByText("165.000")).toHaveCount(0);
});
