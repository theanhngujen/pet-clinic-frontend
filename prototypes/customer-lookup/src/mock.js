const sampleCustomers = [
  {
    id: "demo-customer-1",
    name: "Nguyễn Minh An",
    phoneNumber: "+12025550101",
    email: "minh.an@example.test",
    address: "24 Đường Mẫu, Quận 3",
  },
  {
    id: "demo-customer-2",
    name: null,
    phoneNumber: "+12025550102",
    email: null,
    address: null,
  },
];

export const scenarios = {
  existing: [
    "+1 202 555 0101",
    "Khách đã có hồ sơ",
    "Existing Customer",
    "Bấm Tìm khách rồi mở hồ sơ có thông tin liên hệ.",
    "Search and open the profile to see contact details.",
  ],
  unnamed: [
    "+1 202 555 0102",
    "Khách chưa có tên",
    "Customer without a name",
    "Tìm một khách đã đăng nhập app và chưa bổ sung tên.",
    "Find a Customer who signed in to the app before adding a name.",
  ],
  create: [
    "+1 202 555 0110",
    "Tạo khách mới",
    "Create a Customer",
    "Tìm số chưa có, mở form, nhập tên và lưu.",
    "Search this new number, open the form, enter a name, then save.",
  ],
  invalid: [
    "123",
    "Số điện thoại sai",
    "Invalid phone number",
    "Bấm Tìm khách để xem lỗi tại trường số điện thoại.",
    "Search to see the inline phone validation error.",
  ],
  lookupError: [
    "+1 202 555 0101",
    "Tra cứu mất kết nối",
    "Lookup connection error",
    "Lần tìm đầu tiên bị lỗi. Nút Thử lại dùng số đã nhập.",
    "The first lookup fails. Retry uses the same phone number.",
  ],
  duplicate: [
    "+1 202 555 0111",
    "Trùng số khi lưu",
    "Duplicate number on save",
    "Tạo khách từ kết quả rỗng. Khi lưu, số vừa được đăng ký ở quầy khác.",
    "Start with an empty result. Another desk registers the number before you save.",
  ],
  saveLost: [
    "+1 202 555 0112",
    "Mất kết nối, chưa lưu",
    "Connection lost before saving",
    "Tạo khách và bấm Lưu. Kiểm tra lại sẽ thấy số vẫn trống và cho lưu tiếp.",
    "Create and save. Checking again confirms the number is still free.",
  ],
  saveCommitted: [
    "+1 202 555 0113",
    "Mất kết nối, đã lưu",
    "Connection lost after saving",
    "Lần lưu không trả lời. Kiểm tra lại sẽ tìm thấy hồ sơ đã tạo.",
    "The save does not respond. Checking again finds the Customer that was created.",
  ],
  recheckError: [
    "+1 202 555 0114",
    "Kiểm tra lại bị lỗi",
    "Recheck fails",
    "Sau khi lưu mất kết nối, lần kiểm tra đầu bị lỗi. Kiểm tra lần nữa để tiếp tục.",
    "After the lost save, the first recheck fails. Check again to continue.",
  ],
  profileError: [
    "+1 202 555 0101",
    "Tải hồ sơ bị lỗi",
    "Profile load fails",
    "Tìm và mở hồ sơ rồi bấm Thử lại khi lần tải đầu tiên bị lỗi.",
    "Find and open the profile, then retry after the first load fails.",
  ],
  profileMissing: [
    "+1 202 555 0101",
    "Không tìm thấy hồ sơ",
    "Profile not found",
    "Tìm khách rồi mở hồ sơ để thử phản hồi không tìm thấy.",
    "Find the Customer and open the profile to see the not-found state.",
  ],
  expired: [
    "+1 202 555 0101",
    "Phiên đã hết hạn",
    "Session expired",
    "Bấm Tìm khách để xem màn hình đăng nhập thử.",
    "Search to see the demo sign-in screen.",
  ],
  forbidden: [
    "",
    "Vai trò không có quyền",
    "Role without access",
    "Nạp tình huống để xem giao diện khi vai trò không có quyền.",
    "Load this scenario to see the access-denied screen.",
  ],
};

const wait = () => new Promise((resolve) => setTimeout(resolve, 460));

function canonicalPhone(value) {
  const compact = value.trim().replace(/[\s().-]/g, "");
  const international = compact.startsWith("00")
    ? `+${compact.slice(2)}`
    : compact;
  const withCountry = /^0\d{9}$/.test(international)
    ? `+84${international.slice(1)}`
    : /^84\d{9}$/.test(international)
      ? `+${international}`
      : international;
  if (!/^\+[1-9]\d{6,14}$/.test(withCountry))
    throw new Error("invalid-phone-number");
  return withCountry;
}

export function displayPhone(phone) {
  return phone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "+1 $1 $2 $3");
}

export function mockCustomers(scenario = "existing") {
  const customers = [...sampleCustomers];
  const triggered = new Set();

  function once(key) {
    if (scenario !== key || triggered.has(key)) return false;
    triggered.add(key);
    return true;
  }

  function addCustomer(name, phoneNumber) {
    const customer = {
      id: `demo-customer-${customers.length + 1}`,
      name,
      phoneNumber,
    };
    customers.push(customer);
    return customer;
  }

  return {
    async lookup(phone, rechecking = false) {
      await wait();
      if (once("expired")) throw new Error("unauthenticated");
      if (once("lookupError") || (rechecking && once("recheckError")))
        throw new Error("connection");
      const number = canonicalPhone(phone);
      return customers.find((customer) => customer.phoneNumber === number);
    },
    async save({ name, phone }) {
      await wait();
      const number = canonicalPhone(phone);
      if (once("duplicate")) addCustomer("Phạm Gia An", number);
      if (customers.some((customer) => customer.phoneNumber === number))
        throw new Error("duplicate-phone");
      if (
        !triggered.has("failed-save") &&
        ["saveLost", "recheckError"].includes(scenario)
      ) {
        triggered.add("failed-save");
        throw new Error("connection");
      }
      const customer = addCustomer(name.trim(), number);
      if (once("saveCommitted")) throw new Error("connection");
      return customer;
    },
    async read(id) {
      await wait();
      if (once("profileError")) throw new Error("connection");
      const customer = customers.find((entry) => entry.id === id);
      if (!customer || scenario === "profileMissing")
        throw new Error("customer-not-found");
      return customer;
    },
  };
}
