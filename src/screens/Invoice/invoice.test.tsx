import { act, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pay } from "@/mock/invoiceHandlers";
import { refreshInvoice } from "@/store/invoicesSlice";
import {
  admin,
  api,
  invoice,
  lan,
  medicineLine,
  mochi,
  refuse,
  serviceLine,
  visit,
} from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

const PAGE = `/pets/${mochi.id}/visits/v1/invoice`;
const INVOICE = "*/api/v1/visits/v1/invoice";
const READS = "GET /api/v1/visits/v1/invoice";
const CASH_PAYMENTS = "POST /api/v1/invoices/i1/cash-payments";
const inDialog = () => within(screen.getByRole("dialog"));
type User = ReturnType<typeof openApp>["user"];

const visited = visit("v1", mochi, { state: "COMPLETED", weightKg: 4.5 });
const bath = serviceLine("l1", "Tắm sấy", 200_000);
const amoxicillin = medicineLine("l2", "Amoxicillin", 5_000, 10);

function current() {
  const found = api.db.invoices[0];
  if (!found) {
    throw new Error("The test removed the Invoice");
  }
  return found;
}

const openDialog = async (user: User, name: string) =>
  user.click(await screen.findByRole("button", { name }));
/** Waits for the button, since some changes wait for what PayOS knows of a transfer. */
async function press(user: User, name: string | RegExp) {
  await waitFor(() => {
    expect(inDialog().getByRole("button", { name })).toBeEnabled();
  });
  await user.click(inDialog().getByRole("button", { name }));
}

const answerPaymentLink = (status: number, code: string) => {
  api.server.use(http.post("*/payment-links", () => refuse(status, code)));
};

async function dialogIsGone() {
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

async function fill(user: User, label: string, typed: string) {
  const field = inDialog().getByLabelText(label);
  await user.clear(field);
  await user.type(field, typed);
}

/** Lets the time pass that the app waits before it asks again. Everything else goes on as usual. */
function controlTime() {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"], shouldAdvanceTime: true });
}

beforeEach(() => {
  api.signedInAs = lan;
  api.db.visits = [visited];
  api.db.invoices = [invoice("i1", visited, [bath, amoxicillin])];
});

afterEach(() => {
  vi.useRealTimers();
});

describe("The Invoice of a Visit", () => {
  it("shows what is charged and what it comes to", async () => {
    Object.assign(
      current(),
      invoice(
        "i1",
        visited,
        [serviceLine("l1", "Tắm sấy", 180_000, "Khách quen"), { ...amoxicillin, quantity: 0 }],
        {
          subtotal: 180_000,
          manualDiscount: { amount: 30_000, reason: "Chờ lâu" },
          total: 150_000,
        },
      ),
    );
    openApp(PAGE);

    expect(await screen.findByText("Chưa thanh toán")).toBeVisible();
    expect(screen.getByText("Giá do bác sĩ đặt. Lý do: Khách quen")).toBeVisible();
    expect(screen.getByRole("row", { name: /Amoxicillin.*Không tính tiền/ })).toBeVisible();
    expect(screen.getByText("Giảm giá (Chờ lâu)")).toBeVisible();
    expect(screen.getByText(/^-30\.000/)).toBeVisible();
    expect(screen.getByText(/^150\.000/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Hoàn tiền" })).not.toBeInTheDocument();
  });

  it("is waited for right after the Visit was completed", async () => {
    controlTime();
    api.server.use(http.get(INVOICE, () => refuse(404, "invoice-not-found"), { once: true }));
    openApp(PAGE);
    expect(await screen.findByText("Đang chờ hóa đơn của lượt khám…")).toBeVisible();
    await vi.advanceTimersByTimeAsync(1_000);

    expect(await screen.findByText("Chưa thanh toán")).toBeVisible();
  });

  it("can be asked for again when it takes too long", async () => {
    controlTime();
    const issued = api.db.invoices;
    api.db.invoices = [];
    const { user } = openApp(PAGE);
    await screen.findByText("Đang chờ hóa đơn của lượt khám…");
    for (let times = 1; times <= 10; times += 1) {
      await vi.advanceTimersByTimeAsync(1_000);
      await waitFor(() => {
        expect(api.countOf(READS)).toBe(times + 1);
      });
      // Lets the answer arrive, after which the app waits again.
      await vi.advanceTimersByTimeAsync(50);
    }
    expect(await screen.findByText(/^Lượt khám này chưa có hóa đơn/)).toBeVisible();
    api.db.invoices = issued;
    await user.click(screen.getByRole("button", { name: "Thử lại" }));

    expect(await screen.findByText("Chưa thanh toán")).toBeVisible();
  });

  it("is not for an Admin", async () => {
    api.signedInAs = admin;
    openApp(PAGE);

    expect(await screen.findByText("Bạn không có quyền truy cập trang Hóa đơn.")).toBeVisible();
    expect(api.countOf(READS)).toBe(0);
  });
});

describe("Editing an Invoice", () => {
  it("leaves a line out, changes a quantity and gives a discount", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Sửa hóa đơn");
    await user.click(inDialog().getByRole("checkbox", { name: /^Tắm sấy/ }));
    await fill(user, "Số lượng Amoxicillin", "4");
    await fill(user, "Giảm giá", "5.000");
    await fill(user, "Lý do giảm giá", " Chờ lâu ");
    expect(inDialog().getByText(/^15\.000/)).toBeInTheDocument();
    await press(user, "Lưu");

    await dialogIsGone();
    expect(screen.getByText("Giảm giá (Chờ lâu)")).toBeVisible();
    expect(screen.getByRole("row", { name: /Tắm sấy.*Không tính tiền/ })).toBeVisible();
    expect(current()).toMatchObject({
      total: 15_000,
      manualDiscount: { amount: 5_000, reason: "Chờ lâu" },
    });
  });

  it("brings a line back, for a Medicine with its quantity, and takes the discount away", async () => {
    Object.assign(
      current(),
      invoice(
        "i1",
        visited,
        [
          { ...bath, quantity: 0, amount: 0 },
          { ...amoxicillin, quantity: 0, amount: 0 },
        ],
        { manualDiscount: { amount: 0, reason: "Chờ lâu" } },
      ),
    );
    const { user } = openApp(PAGE);
    await openDialog(user, "Sửa hóa đơn");
    expect(inDialog().getByLabelText("Số lượng Amoxicillin")).toBeDisabled();
    await user.click(inDialog().getByRole("checkbox", { name: /^Tắm sấy/ }));
    await user.click(inDialog().getByRole("checkbox", { name: /^Amoxicillin/ }));
    await user.clear(inDialog().getByLabelText("Giảm giá"));
    await press(user, "Lưu");
    expect(await inDialog().findByText("Nhập số nguyên từ 1 đến 10000.")).toBeInTheDocument();
    await fill(user, "Số lượng Amoxicillin", "2");
    await press(user, "Lưu");

    await dialogIsGone();
    expect(current()).toMatchObject({ total: 210_000, manualDiscount: null });
  });

  it.each([
    ["250001", "Giảm giá không thể lớn hơn tạm tính."],
    ["0", "Nhập số tiền lớn hơn 0, chẳng hạn 50000."],
    ["1,5", "Nhập số tiền lớn hơn 0, chẳng hạn 50000."],
    ["5000", "Nhập lý do giảm giá."],
  ])("refuses the discount '%s' without a reason", async (typed, message) => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Sửa hóa đơn");
    await fill(user, "Giảm giá", typed);
    await press(user, "Lưu");

    expect(await inDialog().findByText(message)).toBeInTheDocument();
    expect(current().version).toBe(0);
  });

  it("shows what a colleague changed before another try", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Sửa hóa đơn");
    Object.assign(current(), { total: 99_000, version: 1 });
    await press(user, "Lưu");
    await user.click(await inDialog().findByRole("button", { name: "Xem dữ liệu hiện tại" }));

    expect(await screen.findByText(/^99\.000/)).toBeVisible();
  });

  it("does not undo what a colleague changed when the page read it meanwhile", async () => {
    const { user, store } = openApp(PAGE);
    await openDialog(user, "Sửa hóa đơn");
    const manualDiscount = { amount: 30_000, reason: "Chờ lâu" };
    Object.assign(current(), { manualDiscount, total: 220_000, version: 1 });
    await act(() => store.dispatch(refreshInvoice("v1")));
    await press(user, "Lưu");

    expect(await inDialog().findByText(/^Dữ liệu đã thay đổi từ khi bạn mở/)).toBeVisible();
    expect(current()).toMatchObject({ manualDiscount, version: 1 });
  });

  it("waits while the bank is processing a transfer, which an edit would make void", async () => {
    answerPaymentLink(409, "bank-transfer-in-progress");
    const { user } = openApp(PAGE);
    await openDialog(user, "Sửa hóa đơn");
    expect(await inDialog().findByText(/^Ngân hàng đang xử lý khoản chuyển/)).toBeVisible();
    expect(inDialog().getByRole("button", { name: "Lưu" })).toBeDisabled();
    await press(user, "Hủy");

    await dialogIsGone();
    expect(screen.getByRole("button", { name: "Sửa hóa đơn" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Thu tiền mặt" })).toBeDisabled();
  });
});

describe("A cash payment", () => {
  it("is recorded for the total that the person confirmed", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    await press(user, /^Đã nhận 250\.000/);

    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
    await dialogIsGone();
    expect(screen.getByText("Tiền mặt")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Sửa hóa đơn" })).not.toBeInTheDocument();
  });

  it("is not recorded twice when the answer got lost", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    api.server.use(
      http.post("*/api/v1/invoices/i1/cash-payments", () => {
        pay(api.db, current(), "CASH");
        return HttpResponse.error();
      }),
    );
    await press(user, /Đã nhận/);
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));

    await dialogIsGone();
    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
    expect(api.countOf(CASH_PAYMENTS)).toBe(1);
  });

  it("is not taken for recorded when the Customer paid by transfer meanwhile", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    api.server.use(
      http.post("*/api/v1/invoices/i1/cash-payments", () => {
        pay(api.db, current(), "BANK_TRANSFER");
        return HttpResponse.error();
      }),
    );
    await press(user, /Đã nhận/);
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));

    expect(await inDialog().findByText(/^Hóa đơn này đã được thanh toán bằng/)).toBeVisible();
    await press(user, "Đóng");
    await dialogIsGone();
    expect(screen.getByText("Đã thanh toán")).toBeVisible();
  });

  it("is not possible while the bank is processing a transfer that began elsewhere", async () => {
    answerPaymentLink(409, "bank-transfer-in-progress");
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    expect(await inDialog().findByText(/^Ngân hàng đang xử lý khoản chuyển/)).toBeVisible();
    expect(inDialog().getByRole("button", { name: /Đã nhận/ })).toBeDisabled();
    await press(user, "Hủy");

    await dialogIsGone();
    expect(screen.getByRole("button", { name: "Thu tiền mặt" })).toBeDisabled();
    expect(api.countOf(CASH_PAYMENTS)).toBe(0);
  });

  it("is possible again once the transfer came to nothing", async () => {
    controlTime();
    api.server.use(
      http.post("*/payment-links", () => refuse(409, "bank-transfer-in-progress"), { once: true }),
    );
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    await inDialog().findByText(/^Ngân hàng đang xử lý khoản chuyển/);
    await press(user, "Hủy");
    expect(screen.getByRole("button", { name: "Thu tiền mặt" })).toBeDisabled();
    await vi.advanceTimersByTimeAsync(15_100);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Thu tiền mặt" })).toBeEnabled();
    });
  });

  it("leads to the current Invoice when a transfer has just paid it", async () => {
    api.server.use(
      http.post("*/payment-links", () => {
        pay(api.db, current(), "BANK_TRANSFER");
        return refuse(409, "invoice-already-paid");
      }),
    );
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    expect(await inDialog().findByText(/^Hóa đơn này đã được thanh toán\./)).toBeVisible();
    expect(inDialog().getByRole("button", { name: /Đã nhận/ })).toBeDisabled();
    await press(user, "Hủy");

    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
  });

  it.each([
    [503, "payos-unavailable", /^Chưa kiểm tra được/],
    [409, "bank-transfer-amount-differs", /^Khách đã chuyển một số tiền khác/],
  ])("is possible with a warning after %i %s", async (status, code, warning) => {
    answerPaymentLink(status, code);
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    expect(await inDialog().findByText(warning)).toBeVisible();
    await press(user, /Đã nhận/);

    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
  });

  it("can be tried again once the Invoice turns out to be Unpaid", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    api.server.use(
      http.post("*/api/v1/invoices/i1/cash-payments", () => HttpResponse.error(), { once: true }),
    );
    await press(user, /Đã nhận/);
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));
    expect(await inDialog().findByText(/^Thay đổi chưa được lưu/)).toBeVisible();
    await press(user, /Đã nhận/);

    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
  });

  it("is refused when a colleague changed the total", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Thu tiền mặt");
    Object.assign(current(), { total: 99_000, version: 1 });
    await press(user, /Đã nhận/);
    expect(await inDialog().findByText(/^Tổng hóa đơn vừa thay đổi/)).toBeVisible();
    await press(user, "Hủy");

    expect(await screen.findByText(/^99\.000/)).toBeVisible();
  });
});

describe("A bank transfer", () => {
  it("shows the QR code until the API says that the Invoice is paid", async () => {
    controlTime();
    const { user } = openApp(PAGE);
    await openDialog(user, "Chuyển khoản");
    expect(await screen.findByRole("img", { name: "Mã QR chuyển khoản" })).toBeVisible();
    expect(inDialog().getByText(/^250\.000/)).toBeVisible();
    expect(inDialog().getByRole("link", { name: "Mở trang thanh toán" })).toHaveAttribute(
      "href",
      `${window.location.origin}/payment-return`,
    );
    await vi.advanceTimersByTimeAsync(3_000);
    await waitFor(() => {
      expect(api.countOf(READS)).toBe(2);
    });
    expect(screen.getByRole("img", { name: "Mã QR chuyển khoản" })).toBeVisible();
    pay(api.db, current(), "BANK_TRANSFER");
    await vi.advanceTimersByTimeAsync(3_100);

    expect(await inDialog().findByText("Đã nhận được chuyển khoản.")).toBeVisible();
    await press(user, "Đóng");
    expect(screen.getByText("Đã thanh toán")).toBeVisible();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(api.countOf(READS)).toBe(3);
  });

  it("gets another QR code after a colleague changed the Invoice", async () => {
    controlTime();
    const { user } = openApp(PAGE);
    await openDialog(user, "Chuyển khoản");
    await screen.findByRole("img", { name: "Mã QR chuyển khoản" });
    Object.assign(current(), { total: 99_000, version: 1 });
    await vi.advanceTimersByTimeAsync(3_000);

    expect(await inDialog().findByText(/^99\.000/)).toBeVisible();
    expect(api.countOf("POST /api/v1/invoices/i1/payment-links")).toBe(2);
  });

  it("gets another QR code after PayOS closed the Payment Link", async () => {
    controlTime();
    const { user } = openApp(PAGE);
    await openDialog(user, "Chuyển khoản");
    await screen.findByRole("img", { name: "Mã QR chuyển khoản" });
    api.server.use(
      http.post("*/payment-links", () =>
        HttpResponse.json({
          amount: 250_000,
          qrCode: "next",
          checkoutUrl: "https://pay.test/next",
        }),
      ),
    );
    await vi.advanceTimersByTimeAsync(15_100);

    await waitFor(() => {
      expect(inDialog().getByRole("link", { name: "Mở trang thanh toán" })).toHaveAttribute(
        "href",
        "https://pay.test/next",
      );
    });
  });

  it("says when another amount arrived, and keeps the QR code when PayOS fails for a moment", async () => {
    controlTime();
    const { user } = openApp(PAGE);
    await openDialog(user, "Chuyển khoản");
    await screen.findByRole("img", { name: "Mã QR chuyển khoản" });
    answerPaymentLink(503, "payos-unavailable");
    await vi.advanceTimersByTimeAsync(15_100);
    await waitFor(() => {
      expect(api.countOf("POST /api/v1/invoices/i1/payment-links")).toBe(2);
    });
    await vi.advanceTimersByTimeAsync(50);
    expect(screen.getByRole("img", { name: "Mã QR chuyển khoản" })).toBeVisible();
    answerPaymentLink(409, "bank-transfer-amount-differs");
    await vi.advanceTimersByTimeAsync(15_100);

    expect(await inDialog().findByText(/^Khách đã chuyển một số tiền khác/)).toBeVisible();
  });

  it("goes on asking while the API cannot be reached", async () => {
    controlTime();
    const { user } = openApp(PAGE);
    await openDialog(user, "Chuyển khoản");
    await screen.findByRole("img", { name: "Mã QR chuyển khoản" });
    api.server.use(http.get(INVOICE, () => HttpResponse.error(), { once: true }));
    await vi.advanceTimersByTimeAsync(3_000);
    expect(await inDialog().findByText(/^Chưa đọc được trạng thái hóa đơn/)).toBeVisible();
    pay(api.db, current(), "BANK_TRANSFER");
    await vi.advanceTimersByTimeAsync(3_100);

    expect(await inDialog().findByText("Đã nhận được chuyển khoản.")).toBeVisible();
  });

  it("leaves cash possible when PayOS does not answer", async () => {
    const { user } = openApp(PAGE);
    api.server.use(
      http.post("*/payment-links", () => refuse(503, "payos-unavailable"), { once: true }),
    );
    await openDialog(user, "Chuyển khoản");
    expect(await inDialog().findByText(/^PayOS hiện không phản hồi/)).toBeVisible();
    await press(user, "Đóng");
    expect(screen.getByRole("button", { name: "Thu tiền mặt" })).toBeEnabled();
    await openDialog(user, "Chuyển khoản");

    expect(await screen.findByRole("img", { name: "Mã QR chuyển khoản" })).toBeVisible();
  });

  it("that the bank is processing keeps the person from taking cash as well", async () => {
    controlTime();
    const { user } = openApp(PAGE);
    api.server.use(http.post("*/payment-links", () => refuse(409, "bank-transfer-in-progress")));
    await openDialog(user, "Chuyển khoản");
    expect(
      await inDialog().findByText(/^Ngân hàng đang xử lý khoản chuyển của khách/),
    ).toBeVisible();
    await press(user, "Đóng");
    expect(screen.getByRole("button", { name: "Thu tiền mặt" })).toBeDisabled();
    pay(api.db, current(), "BANK_TRANSFER");
    await vi.advanceTimersByTimeAsync(3_100);

    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
  });

  it("is not possible for a total of 0, which is settled in cash", async () => {
    Object.assign(current(), invoice("i1", visited, []));
    const { user } = openApp(PAGE);
    expect(await screen.findByText(/^Tổng hóa đơn là 0/)).toBeVisible();
    expect(screen.getByRole("button", { name: "Chuyển khoản" })).toBeDisabled();
    await openDialog(user, "Thu tiền mặt");
    await press(user, /^Đã nhận 0/);

    expect(await screen.findByText("Đã thanh toán")).toBeVisible();
  });
});

describe("A Refund", () => {
  beforeEach(() => {
    pay(api.db, current(), "BANK_TRANSFER");
  });

  it("needs a reason and a method, and says what it means", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Hoàn tiền");
    expect(
      inDialog().getByText(/^Hoàn lại toàn bộ 250\.000.*không có hóa đơn nào khác/),
    ).toBeVisible();
    await press(user, "Hoàn tiền");
    expect(await inDialog().findByText("Nhập lý do hoàn tiền.")).toBeInTheDocument();
    expect(inDialog().getByText("Chọn cách trả lại tiền.")).toBeInTheDocument();
    await fill(user, "Lý do hoàn tiền", "Thu nhầm");
    await user.click(inDialog().getByRole("radio", { name: "Tiền mặt" }));
    await press(user, "Hoàn tiền");

    expect(await screen.findByText("Đã hoàn tiền")).toBeVisible();
    await dialogIsGone();
    expect(screen.getByText("Thu nhầm")).toBeVisible();
    expect(current().refund).toMatchObject({ reason: "Thu nhầm", method: "CASH" });
    expect(screen.queryByRole("button", { name: "Hoàn tiền" })).not.toBeInTheDocument();
  });

  it("is looked for when the answer got lost", async () => {
    const { user } = openApp(PAGE);
    await openDialog(user, "Hoàn tiền");
    await fill(user, "Lý do hoàn tiền", "Thu nhầm");
    await user.click(inDialog().getByRole("radio", { name: "Tiền mặt" }));
    api.server.use(
      http.post("*/refunds", () => {
        Object.assign(current(), {
          state: "REFUNDED",
          refund: { reason: "Thu nhầm", method: "CASH", refundedAt: "2026-12-31T05:00:00Z" },
          version: 2,
        });
        return HttpResponse.error();
      }),
    );
    await press(user, "Hoàn tiền");
    await user.click(await inDialog().findByRole("button", { name: "Kiểm tra lại" }));

    await dialogIsGone();
    expect(await screen.findByText("Đã hoàn tiền")).toBeVisible();
    expect(api.countOf("POST /api/v1/invoices/i1/refunds")).toBe(1);
  });
});
