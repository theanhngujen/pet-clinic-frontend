# Run a Visit at the Front Desk

Customer Service Staff see which Pets are at the Clinic, start a Visit without an Appointment, record the weight and the Services performed, and complete the Visit. Veterinarians and Admins do not have these actions yet.

## Wireframes

### Lượt khám, at `/visits` or `/visits?date=2026-12-31`

```text
Lượt khám                               [Bắt đầu lượt khám cho khách]
[Đang ở Clinic | Theo ngày bắt đầu]
[<]  [31/12/2026]  [>]  [Hôm nay]  [Tải lại]      only by day

Bắt đầu           Thú cưng  Khách hàng  Bác sĩ  Trạng thái
31/12/2026 09:00  [Tên]     [Tên]       [Tên]   Đang khám  Cấp cứu   [Mở]
```

### Start a Visit, from the profile of an active Pet, the list of its Customer or a No-Show

```text
Bắt đầu lượt khám cho [Tên]
Bác sĩ   [                    ]
[ ] Cấp cứu
              [Hủy]  [Bắt đầu]
```

### One Visit, at `/pets/{petId}/visits/{visitId}`

```text
[Về hồ sơ thú cưng]
Lượt khám                                                  [Tải lại]

[Tên thú cưng]                                 Đang khám  Cấp cứu
Khách hàng   [Tên]
Bác sĩ       [Tên]
Clinic       [Tên]
Bắt đầu      31/12/2026 09:00
Cân nặng     [6,4 kg hoặc Chưa ghi nhận]
[Ghi cân nặng | Sửa cân nặng]  [Hoàn tất lượt khám]

Dịch vụ đã thực hiện                               [Thêm dịch vụ]
[Tên]        300.000 ₫   [Xóa]
[Tên]        150.000 ₫   Đi kèm hồ sơ khác, không xóa riêng được

Bệnh án      [Chẩn đoán]   [Thuốc · Cách dùng · Số lượng]
```

## Screen states

The dialogs follow the states in [Keep the profile of a Customer](customer-profile.md#screen-states).

| State | What the employee sees and can do |
| --- | --- |
| No weight yet | The Visit cannot be completed, and a Service priced by Weight Tier cannot be chosen. The page says so in both places. |
| Choosing a Service | They stand below their Service Category. The search finds the names of both. |
| Anesthesia needed | After `anesthesia-consent-missing` the dialog explains that this version cannot record the consent yet. |
| Uncertain start or Service | Neither must be sent twice, so the dialog offers **Kiểm tra lại**. It looks for an open Visit of the Pet like the one asked for, or for a Service that was not there before. |
| Surgery not finished | The Visit stays open, and the dialog says what is missing. |
| Completed | The page offers no changes and leads to the [Invoice](invoices.md), which also opens right after completing. |
| Visit of another Clinic | It can be read without its Services, which the API keeps from other Clinics. |
| No such Visit | The page says so. |

The Internal Note of the Veterinarian is not shown. The page does not refresh by itself. **Tải lại** does.

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| Lists | `GET /api/v1/clinics/{id}/visits/open` and `GET /api/v1/clinics/{id}/visits?date=`. |
| Start | `POST /api/v1/clinics/{id}/visits` with `emergency`. |
| One Visit | `GET /api/v1/pets/{id}/visits`, since the API gives no single Visit. |
| Weight | `PUT /api/v1/visits/{id}/weight` with `version`. The Services performed are loaded again afterwards. |
| Services | `GET /api/v1/services` and `/service-categories`, then `POST` or `DELETE` below `/api/v1/visits/{id}/services`. |
| Complete | `POST /api/v1/visits/{id}/complete`. |

## Acceptance criteria

1. **Lượt khám** shows the open Visits of the Clinic, and those that started on a chosen day in Vietnam.
2. A Visit starts at an active Pet, with a Veterinarian of the Clinic, as a walk-in or as an Emergency Visit, and then opens.
3. The weight is above 0 and below 1000 kg with at most two decimals, typed with a comma or a point.
4. Active Services can be found by name or by Service Category and added.
5. A Service added by hand can be removed. One that came with another record says why it cannot.
6. When the answer to a start or to a new Service is lost, the app checks before it offers to send it again.
7. Completing needs a weight, asks for confirmation and says that it cannot be undone.
8. A completed Visit leads to its Invoice.
9. A completed Visit and a Visit of another Clinic offer no changes.
