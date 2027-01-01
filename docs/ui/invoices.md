# Settle an Invoice at the Front Desk

Customer Service Staff check the Invoice of a completed Visit, take its payment in cash or by bank transfer, and record a Refund. They also see the Revenue of a day. Admins do not have these pages yet.

## Wireframes

### One Invoice, at `/pets/{petId}/visits/{visitId}/invoice`

```text
[Về lượt khám]
Hóa đơn                                                    [Tải lại]

[Tên thú cưng]                                       Chưa thanh toán
Khách hàng   [Tên]
Lập lúc      31/12/2026 10:00

Chi tiết                                              [Sửa hóa đơn]
Dịch vụ hoặc thuốc    Đơn giá      Số lượng   Thành tiền
[Tên]                 150.000 ₫    1          150.000 ₫
[Tên]                 200.000 ₫    0          Không tính tiền
                                   Tạm tính             150.000 ₫
                                   Giảm giá ([lý do])   -10.000 ₫
                                   Tổng cộng            140.000 ₫

Thanh toán   [Thu tiền mặt]  [Chuyển khoản]           while Unpaid
[Hoàn tiền]                                           once Paid
```

### Sửa hóa đơn

```text
[x] [Dịch vụ] · 150.000 ₫
[x] [Thuốc] · 5.000 ₫                                  [× 10]
Giảm giá          [          ₫]
Lý do giảm giá    [                    ]
Tổng cộng                                            200.000 ₫
              [Hủy]  [Lưu]
```

### Take the payment

```text
Thu tiền mặt                        Chuyển khoản
Số tiền cần thu                     Số tiền chuyển khoản
140.000 ₫                           140.000 ₫
Chỉ xác nhận sau khi đã nhận        [mã QR]
đủ tiền.                            [Mở trang thanh toán]
   [Hủy]  [Đã nhận 140.000 ₫]       Đang chờ khách chuyển khoản.   [Đóng]
```

### Hóa đơn, at `/invoices` or `/invoices?date=2026-12-31`

```text
Hóa đơn
[<]  [31/12/2026]  [>]  [Hôm nay]  [Tải lại]

Doanh thu trong ngày
Tiền mặt 140.000 ₫     Chuyển khoản 0 ₫     Tổng cộng 140.000 ₫

Thanh toán lúc    Thú cưng  Khách hàng  Phương thức  Đã thu     Đã hoàn
31/12/2026 10:05  [Tên]     [Tên]       Tiền mặt     140.000 ₫  0 ₫   [Mở]
```

### After the checkout page, at `/payment-return`

```text
Bạn đã rời trang thanh toán
Nếu bạn thanh toán từ ứng dụng Pet Health, hãy mở lại ứng dụng.
Nếu bạn đang ở quầy, nhân viên sẽ báo cho bạn.
```

## Screen states

The dialogs follow the states in [Keep the profile of a Customer](customer-profile.md#screen-states).

| State | What the employee sees and can do |
| --- | --- |
| Not issued yet | The API issues the Invoice shortly after the Visit was completed. The page asks again every second, up to 10 times, and then offers **Thử lại**. |
| Line left out | It stays on the Invoice, marked as not charged, until an edit brings it back. The quantity of a Medicine must be entered again then, since the API does not keep it. |
| Total of 0 | Only cash is possible, which settles the Invoice. The page says so. |
| Uncertain payment or Refund | Neither may be recorded twice, so the dialog offers **Kiểm tra lại**, which reads the Invoice again. If a transfer paid it meanwhile, the dialog says that the cash is not recorded and has to be returned. |
| QR code on screen | The Invoice is read every 3 seconds. Only its state shows that the money arrived. A new version of the Invoice gets another QR code. PayOS is asked for the Payment Link every 15 seconds, so that one it closed is replaced. |
| PayOS unavailable | The dialog explains it and offers **Thử lại**. A QR code that is on screen stays. Cash stays possible. |
| Before cash or an edit | A transfer may have begun on another computer or in the app of the Customer, so the dialog asks PayOS before it can be confirmed. If PayOS does not answer, the dialog says to ask the Customer and can be confirmed. |
| Transfer in progress | Cash is not offered, because the Customer would pay twice, and neither is an edit, which would make the transfer void. The Invoice is read on until the transfer arrives, and PayOS is asked on in case it comes to nothing. |
| Other amount transferred | The Invoice stays Unpaid. The dialogs for the transfer and for cash say to return the money and take cash. |
| Changed during an edit | The edit carries the version that the dialog was opened with, so it never undoes one by a colleague that the page read meanwhile. |
| Refund | The dialog says that it covers the full amount, that the Visit gets no other Invoice and that it cannot be undone. |
| Unpaid Invoices of the Clinic | The API has no list of them yet ([backend issue](https://github.com/theanhngujen/pet-clinic-backend/issues/107)), so they open from their Visit. |

The page after the checkout page is public. It neither reads nor repeats what PayOS adds to its address. It asks the Customer to open the mobile app again in words, because the app has no address yet that a link could open.

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| One Invoice | `GET /api/v1/visits/{id}/invoice`. |
| Edit | `PUT /api/v1/invoices/{id}` with every line that is charged, the Manual Discount and `version`. It cancels the open Payment Link. |
| Cash | `POST /api/v1/invoices/{id}/cash-payments` with the total that the employee confirmed. |
| Bank transfer | `POST /api/v1/invoices/{id}/payment-links`. It answers with the open Payment Link when there is one, and creates one otherwise. Only this request tells of a transfer in progress, so cash and an edit send it too. |
| Refund | `POST /api/v1/invoices/{id}/refunds` with `reason` and `method`. |
| Day | `GET /api/v1/clinics/{id}/invoices?date=`. The app adds up the Revenue, since the report of the API is for Admins. |

`PHSMS_PAYOS_RETURN_URL` of the backend must be the address of `/payment-return`.

## Acceptance criteria

1. Completing a Visit opens its Invoice, and a completed Visit leads to it.
2. An Unpaid Invoice can be corrected: lines, quantities of Medicines, and a Manual Discount of at most the subtotal with a reason.
3. Cash is recorded for the full total after a confirmation that shows it.
4. A transfer counts as paid only once the API says so.
5. A lost answer to a payment or a Refund leads to a check before another try.
6. A Refund needs a reason and a method.
7. **Hóa đơn** shows what was received and refunded on a day in Vietnam. A Refund comes off the Payment Method its Invoice was paid with.
8. `/payment-return` needs no Sign-In and shows no payment data.
