# Keep the Profile of a Pet

Customer Service Staff add a Pet to a Customer and keep its details, photo and Microchip on its profile. The page also shows the Vaccination Record and the Visits at every Clinic. An Admin sees the same page without the actions. It opens from the [Customer profile](customer-profile.md), from the search by Microchip or from its address, `/pets/{petId}`.

## Wireframes

### Profile

```text
[Về hồ sơ khách hàng]

Hồ sơ thú cưng

[Tên]                          [Đã mất | Không còn nuôi]  [Bắt đầu lượt khám]  [Đặt lịch]  [Sửa thông tin]
[Ảnh hoặc Chưa có ảnh]   Loài        [Chó | Mèo]
[Thêm ảnh | Đổi ảnh]     Giống       [Giống hoặc Chưa rõ]
                         Giới tính   [Đực | Cái | Chưa rõ]
                         Ngày sinh   [12/04/2023 hoặc Chưa rõ]
[Ghi nhận đã mất]  [Ghi nhận không còn nuôi]

Microchip                      [Ghi nhận microchip | Sửa số microchip]
Số microchip   [15 chữ số]
Ngày cấy       [khi có dữ liệu]
Nơi cấy        [khi có dữ liệu]
Số trước đây   [Số · Thay lúc · Người thay · Lý do]

Tiêm phòng     [Vắc-xin · Ngày tiêm · Clinic · Ngày tiêm tiếp]

Các lượt khám  [Bắt đầu · Clinic · Bác sĩ · Chẩn đoán hoặc Đang khám]
```

### Search by Microchip, on the page Khách hàng

```text
Tìm theo microchip
Số microchip   [                         ]  [Tìm thú cưng]
[Tên · Loài · Giống]
```

## Screen states

The dialogs follow the states in [Keep the profile of a Customer](customer-profile.md#screen-states). The parts of the page load separately, and each has its own **Thử lại**.

| State | What the employee sees and can do |
| --- | --- |
| Adding or editing | Name and species are required. Breed, sex and date of birth may stay unknown. The date is not in the future. Enter in the date field confirms the date and does not save. |
| Uploading a photo | A JPEG, PNG or WebP of at most 10 MB. Anything else is refused before the upload. After a failure the upload can be repeated, and the Pet keeps its earlier photo. |
| Marking as deceased or no longer owned | The dialog names the Pet and says that this cannot be undone. |
| No longer active | The page says why. The details and the photo can still be corrected. The Microchip cannot be changed, and the Pet leaves the list of the Customer. |
| Search by Microchip | Several Pets can have the number when all but one are no longer active. Each of those is marked. The search and its result stay while the employee opens a profile and comes back, and show what was changed there. |

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| Add | `POST /api/v1/customers/{id}/pets`. The profile of the new Pet opens. |
| Read | `GET /api/v1/pets/{id}`, and below it `/vaccinations`, `/visits` and `/microchip/earlier-numbers`. |
| Edit | `PUT /api/v1/pets/{id}` with `version`. |
| Mark | `POST /api/v1/pets/{id}/mark-deceased` or `/mark-no-longer-owned`. They take no version, so after a lost answer the page is loaded again before another try. |
| Photo | `POST /api/v1/pets/{id}/photo-uploads`, then `PUT` of the file to the `uploadUrl` of object storage, then `PUT /api/v1/pets/{id}/photo` with `version`. The request to object storage never carries the access token. |
| Microchip | `POST /api/v1/pets/{id}/microchip`, or `/microchip/correct` with a reason and `version`. |
| Search | `GET /api/v1/pets?microchipNumber=<15 digits>`. |

Moments are shown in Vietnamese time. The number of a Microchip stays out of client routes, like a phone number.

## Acceptance criteria

1. A Pet is added with a name and a species, and its profile opens.
2. The profile shows the details, photo, Microchip, Vaccination Record and Visits at every Clinic, latest first, and leads back to the Customer.
3. A file of another type and one above 10 MB are refused before the upload. A failed upload can be repeated and leaves the earlier photo.
4. A Microchip is recorded with exactly 15 digits and, if known, the date. A correction needs a reason, and the earlier number stays readable.
5. `duplicate-microchip`, `invalid-microchip-number` and `implantation-date-in-future` are explained beside the field.
6. A Pet is marked as deceased or no longer owned only after a warning that names it. Then the page no longer offers a Microchip.
7. The page **Khách hàng** finds a Pet by its Microchip.
8. An Admin sees the profile without any action.
