import { expect, type Page } from "@playwright/test";
import type { StaffSignInRequest } from "../src/api/generatedTypes";
import { signInAs } from "../e2e/signInAs";
import { randomPhoneNumber, test } from "./fixtures";

const phoneNumber = (page: Page) => page.getByLabel("Số điện thoại");
const result = (page: Page) => page.getByRole("region", { name: "Kết quả tra cứu" });
const createButton = (page: Page) => page.getByRole("button", { name: "Tạo khách hàng" });
const profile = (page: Page) => page.getByRole("heading", { name: "Hồ sơ khách hàng" });
const menuItem = (page: Page) => page.getByRole("link", { name: "Khách hàng", exact: true });

async function openLookup(page: Page, person: StaffSignInRequest): Promise<void> {
  await page.goto("/customers");
  await signInAs(page, person.username, person.password);
}

async function lookUp(page: Page, number: string): Promise<void> {
  await phoneNumber(page).fill(number);
  await phoneNumber(page).press("Enter");
}

test("a number without a Customer leads to the form, and saving opens the profile", async ({
  page,
  frontDesk,
}) => {
  const number = randomPhoneNumber();
  // The profile writes the number in groups of digits.
  const digits = new RegExp(number.replace(/\B/g, " ?"));
  await openLookup(page, frontDesk);
  await lookUp(page, number);
  await createButton(page).click();
  await page.getByLabel("Họ và tên").fill("Trần Văn An");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(profile(page)).toBeVisible();
  await expect(page.getByText("Trần Văn An")).toBeVisible();
  await expect(page.getByText(digits)).toBeVisible();

  await page.reload();
  await expect(profile(page)).toBeVisible();
  await expect(page.getByText("Trần Văn An")).toBeVisible();
  await expect(page.getByText(digits)).toBeVisible();
});

test("a number in international form finds the Customer who gave it in national form", async ({
  page,
  frontDesk,
  createCustomer,
}) => {
  const number = randomPhoneNumber();
  const customer = await createCustomer(number);
  await openLookup(page, frontDesk);
  await lookUp(page, `+84 ${number.slice(1, 4)}-${number.slice(4, 7)}-${number.slice(7)}`);
  await expect(result(page)).toContainText(customer.name);
});

test("a number that is not valid shows the message beside the field", async ({
  page,
  frontDesk,
}) => {
  await openLookup(page, frontDesk);
  await lookUp(page, "0912 345");
  await expect(phoneNumber(page)).toHaveAccessibleDescription(
    "Số điện thoại không hợp lệ. Kiểm tra số rồi thử lại.",
  );
  await expect(result(page)).toBeHidden();
});

test("saving shows the Customer whom a colleague created after the empty result", async ({
  page,
  frontDesk,
  createCustomer,
}) => {
  const number = randomPhoneNumber();
  await openLookup(page, frontDesk);
  await lookUp(page, number);
  await createButton(page).click();
  const customer = await createCustomer(number);
  await page.getByLabel("Họ và tên").fill("Lê Văn Minh");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText(/^Số điện thoại này đã được đăng ký/)).toBeVisible();
  await expect(result(page)).toContainText(customer.name);
});

test("a person whose access token is refused stays signed in and gets the result", async ({
  page,
  frontDesk,
  createCustomer,
}) => {
  const number = randomPhoneNumber();
  const customer = await createCustomer(number);
  await openLookup(page, frontDesk);
  const lookups = "**/api/v1/customers?*";
  await page.route(
    lookups,
    (route) => {
      const headers = route.request().headers();
      return route.continue({
        headers: { ...headers, authorization: `${headers.authorization}-changed` },
      });
    },
    { times: 1 },
  );
  const refused = page.waitForResponse(lookups);
  await lookUp(page, number);
  expect((await refused).status()).toBe(401);
  await expect(result(page)).toContainText(customer.name);
  await expect(page.getByRole("banner").getByText(frontDesk.username)).toBeVisible();
});

test("an Admin finds a Customer and opens the profile, but cannot create one", async ({
  page,
  admin,
  createCustomer,
}) => {
  const number = randomPhoneNumber();
  const customer = await createCustomer(number);
  await openLookup(page, admin);
  await expect(menuItem(page)).toBeVisible();
  await lookUp(page, randomPhoneNumber());
  await expect(result(page)).toContainText("Chưa tìm thấy khách hàng với số này.");
  await expect(createButton(page)).toBeHidden();

  await lookUp(page, number);
  await result(page).getByRole("button", { name: "Mở hồ sơ" }).click();
  await expect(profile(page)).toBeVisible();
  await expect(page.getByText(customer.name)).toBeVisible();
});

test("a Veterinarian has no Customers in the menu and is denied its page", async ({
  page,
  veterinarian,
}) => {
  await openLookup(page, veterinarian);
  await expect(page.getByText("Chưa có chức năng nào cho vai trò của bạn.")).toBeVisible();
  await expect(menuItem(page)).toBeHidden();

  await page.goto("/customers");
  await expect(page.getByRole("alert")).toHaveText("Bạn không có quyền truy cập trang Khách hàng.");
  await expect(menuItem(page)).toBeHidden();
});

test("a Customer gets new details and a new phone number, and is found by it", async ({
  page,
  frontDesk,
  createCustomer,
}) => {
  const number = randomPhoneNumber();
  const newNumber = randomPhoneNumber();
  await createCustomer(number);
  await openLookup(page, frontDesk);
  await lookUp(page, number);
  await page.getByRole("button", { name: "Mở hồ sơ" }).click();
  await expect(page.getByText("Khách hàng chưa có thú cưng nào.")).toBeVisible();

  await page.getByRole("button", { name: "Sửa thông tin" }).click();
  await page.getByLabel("Họ và tên").fill("Phạm Thu Hà");
  await page.getByLabel("Email").fill("ha@example.com");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("ha@example.com")).toBeVisible();

  await page.getByRole("button", { name: "Đổi số điện thoại" }).click();
  await page.getByLabel("Số điện thoại mới").fill(newNumber);
  await page.getByLabel("Số điện thoại mới").press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.goto("/customers");
  await lookUp(page, newNumber);
  await expect(result(page)).toContainText("Phạm Thu Hà");
  await lookUp(page, number);
  await expect(page.getByText("Chưa tìm thấy khách hàng với số này.")).toBeVisible();
});
