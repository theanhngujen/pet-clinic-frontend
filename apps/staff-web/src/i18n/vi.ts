export const vi = {
  app: {
    loading: "Đang tải…",
    unreachable: "Không kết nối được máy chủ.",
    retry: "Thử lại",
    supportCode: "Mã hỗ trợ: {{correlationId}}",
  },
  language: {
    switch: "EN",
    switchLabel: "Switch to English",
  },
  signIn: {
    title: "Đăng nhập",
    username: "Tên đăng nhập",
    usernameRequired: "Nhập tên đăng nhập.",
    password: "Mật khẩu",
    passwordRequired: "Nhập mật khẩu.",
    submit: "Đăng nhập",
    pending: "Đang đăng nhập…",
    invalidCredentials: "Tên đăng nhập hoặc mật khẩu không đúng.",
    failed: "Không thể đăng nhập.",
    ended: "Phiên đăng nhập đã hết hạn.",
  },
  switchUser: {
    action: "Đổi người dùng",
    pending: "Đang đăng xuất…",
    failed: "Chưa đăng xuất được.",
  },
  shell: {
    menu: "Menu chính",
    clinicFailed: "Chưa tải được tên Clinic",
  },
  role: {
    ADMIN: "Quản trị viên",
    VETERINARIAN: "Bác sĩ thú y",
    CUSTOMER_SERVICE_STAFF: "Nhân viên tiếp nhận",
    CUSTOMER: "Khách hàng",
  },
  home: {
    title: "Trang chủ",
    greeting: "Xin chào, {{username}}",
    noFeatures: "Chưa có chức năng nào cho vai trò của bạn.",
  },
  customers: {
    title: "Khách hàng",
    comingSoon: "Tra cứu khách hàng đang được xây dựng.",
  },
};

export type Translation = typeof vi;
