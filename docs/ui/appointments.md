# Book and Check In Appointments

Customer Service Staff see the Appointments of their Clinic for one day, book one for a Pet, cancel one and check one in, which starts its Visit. Veterinarians and Admins do not have these pages yet.

## Wireframes

### Lịch hẹn, at `/appointments?date=2026-12-31`

```text
Lịch hẹn                                          [Đặt lịch cho khách]
[<]  [31/12/2026]  [>]  [Hôm nay]  [Tải lại]

Giờ    Thú cưng  Khách hàng  Nhóm dịch vụ  Ghi chú  Trạng thái
09:00  [Tên]     [Tên]       [Tên]         [...]    Đã đặt     [Tiếp nhận]  [Hủy lịch]
       [Tên]     [Tên]       [Tên]                  Không đến  [Bắt đầu lượt khám]
10:30  [Tên]     [Tên]       [Tên]                  Đã hủy
                                                    Lý do: [...]
```

Without a date in its address the page opens on today in Vietnamese time. The time stands once for all Appointments of its Time Slot. The names lead to the profiles. **Đặt lịch cho khách** leads to the [Customer lookup](customer-lookup.md), because a booking starts at a Pet.

### Book, from the profile of an active Pet or the list of its Customer

```text
Đặt lịch cho [Tên]
Nhóm dịch vụ   [                         ]
Ngày hẹn       [31/12/2026]
Khung giờ      ( ) 08:00 còn 2 chỗ   ( ) 08:30 còn 1 chỗ
               (-) 09:00 hết chỗ     ( ) 09:30 còn 2 chỗ
Ghi chú        [                         ]
                              [Hủy]  [Đặt lịch]
```

### Cancel and check in

```text
Hủy lịch của [Tên] lúc 09:00            Tiếp nhận [Tên] lúc 09:00
Lý do hủy  [                    ]       Bác sĩ  [                    ]
Khách hàng không thấy lý do này.
              [Hủy]  [Hủy lịch]                   [Hủy]  [Tiếp nhận]
```

## Screen states

The dialogs follow the states in [Keep the profile of a Customer](customer-profile.md#screen-states).

| State | What the employee sees and can do |
| --- | --- |
| Choosing a Time Slot | They load once a Service Category and a date are chosen. Another category or date empties the choice. A full one cannot be chosen, and a day without any says so. |
| Time Slot gone | After `slot-full` or `time-slot-not-offered` the Time Slots load again, the choice is emptied and the rest of the draft stays. |
| Uncertain booking | A booking must not be sent twice, so the dialog offers **Kiểm tra lại** instead. It looks for the Appointment on its day. If it is there, the booking is done. If not, the draft can be sent again. If the check fails, it can be repeated. |
| Changed by someone else | After `appointment-not-booked`, closing the dialog loads the day again. |
| No-Show | The Pet may still come. **Bắt đầu lượt khám** then starts a [Visit](visits.md) without an Appointment. |

The page does not refresh by itself. **Tải lại** does.

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| Day | `GET /api/v1/clinics/{id}/appointments?date=`, which returns the Time Slots with their Appointments. |
| Book | `GET /api/v1/service-categories`, `GET /api/v1/clinics/{id}/time-slots?date=&serviceCategoryId=`, then `POST /api/v1/clinics/{id}/appointments`. |
| Cancel | `POST /api/v1/appointments/{id}/cancel` with a reason. |
| Check in | `GET /api/v1/clinics/{id}/veterinarians`, then `POST /api/v1/appointments/{id}/check-in`. |

`startsAt` is a local time in Vietnam without an offset. Show it and send it unchanged.

## Acceptance criteria

1. The page shows a day by Time Slot, with Appointments in every state, and opens on today in Vietnam.
2. A booking starts at an active Pet and asks for the Service Category, a date from today up to 60 days ahead, a Time Slot and an optional note of at most 500 characters. Afterwards its day opens.
3. The number of places left is shown, and a full Time Slot cannot be chosen.
4. `slot-full` and `time-slot-not-offered` load the Time Slots again and keep the draft. `pet-already-booked` is explained.
5. When the answer to a booking is lost, the app checks the day before it offers to book again.
6. Cancelling needs a reason of at most 500 characters, and the dialog says that the Customer does not see it.
7. Checking in asks for a Veterinarian of the Clinic, starts the Visit and opens it.
8. Only a Booked Appointment can be cancelled or checked in. A No-Show can start a Visit without an Appointment.
