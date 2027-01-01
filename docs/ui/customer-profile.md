# Keep the Profile of a Customer

Customer Service Staff correct the details and the phone number of a Customer on the profile, and see the Customer's active Pets. An Admin sees the same page without the actions. The page opens from the [Customer lookup](customer-lookup.md) or from its address, `/customers/{customerId}`.

## Wireframes

### Profile

```text
[Về tra cứu]

Hồ sơ khách hàng

Thông tin liên hệ                  [Sửa thông tin]  [Đổi số điện thoại]
Họ và tên      [Tên hoặc Chưa có tên]
Số điện thoại  [Số điện thoại]
Email          [khi có dữ liệu]
Địa chỉ        [khi có dữ liệu]

Thú cưng                                             [Thêm thú cưng]
Tên            Loài           Giống
[Tên]          [Chó hoặc Mèo] [Giống hoặc Chưa rõ]
```

### Edit the details

```text
Sửa thông tin khách hàng
Họ và tên      [                         ]
Email          [                         ]
Địa chỉ        [                         ]
                              [Hủy]  [Lưu]
```

### Change the phone number

```text
Đổi số điện thoại
! Tài khoản ứng dụng bị đóng          (only with a Customer Account)
i Khách hàng chưa từng có thú cưng mà đang giữ số mới sẽ bị xóa
Số điện thoại mới  [                     ]
                 [Hủy]  [Đổi số điện thoại]
```

The phone number has a dialog of its own, because it identifies the Customer and changing it has consequences that other details do not have. [Customer identity](../adr/0001-customer-identified-by-phone-number.md)

## Screen states

| State | What the employee sees and can do |
| --- | --- |
| Loading or failed | The profile and the Pets load separately. Each shows that it is loading, and **Thử lại** after a failure. |
| No Pets | **Khách hàng chưa có thú cưng nào.** Pets that died or have another owner are not listed. |
| Editing | The name is required, with at most 200 characters, the email 254 and the address 500. An emptied email or address is removed. |
| Sending | The dialog cannot be closed, and the change is sent once. |
| Refused | The message stands beside the field it is about, otherwise above the buttons. The draft stays. |
| Changed by someone else | On `409 concurrent-modification` the dialog says so and offers only **Xem dữ liệu hiện tại**, which closes it and loads the page again. |
| Uncertain | After a lost connection or a service error the draft stays and can be sent again. The version in the request keeps the API from applying it twice. Closing the dialog loads the page again. |

Every later dialog that changes a record follows the same states. `src/components/ChangeDialog.tsx` holds them.

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| Read | `GET /api/v1/customers/{id}` and `GET /api/v1/customers/{id}/pets`, which returns active Pets only. |
| Edit the details | `PUT /api/v1/customers/{id}` with `name`, `email`, `address` and `version`. A detail that is null is removed. |
| Change the number | `POST /api/v1/customers/{id}/change-phone-number` with `phoneNumber` as typed and `version`. `duplicate-phone` means that a Customer who has a Pet holds the number. |

After a change the profile and the retained lookup show what the API returned. If the lookup still shows the Customer whose number was taken over, it is cleared.

## Acceptance criteria

1. Customer Service Staff edit the name, the email and the address. A blank name and an email that is none are not sent.
2. A field that the API refuses has the message beside it, and the draft stays.
3. When a colleague changed the Customer meanwhile, the current details are shown before another save.
4. The dialog for the number says that the Customer Account is closed, if there is one, and that a Customer who never had a Pet loses their profile if they hold the new number.
5. `duplicate-phone` and `invalid-phone-number` are explained beside the field.
6. After a change, **Về tra cứu** shows neither the old details nor the old number.
7. Active Pets are listed with name, species and breed. Each name opens the [profile of the Pet](pet-profile.md), and so does saving a new one.
8. An Admin sees the profile and the Pets without any action.
