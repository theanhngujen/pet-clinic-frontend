# Find or Create a Customer at the Front Desk

Customer Service Staff use this React Staff Web flow to find a Customer by phone number, create a record when the number is new and open the [Customer profile](customer-profile.md). Admins use the same lookup and profile but cannot create a Customer. Phone numbers identify Customers across Clinics. The same lookup serves Customers with and without a Customer Account. [Customer identity](../adr/0001-customer-identified-by-phone-number.md)

## Wireframes

### Customer lookup

```text
Staff Web / Khách hàng

Khách hàng
Số điện thoại   [                         ]  [Tìm khách]

Kết quả tra cứu
  Khi tìm thấy     [Tên hoặc Chưa có tên] · [Số điện thoại]  [Mở hồ sơ]
  Khi chưa có      Chưa tìm thấy khách hàng với số này.      [Tạo khách hàng]
```

Show one outcome at a time beneath the search form. On entry, the page shows the phone field and search action. After a match, the result displays the phone number returned by the API, a Vietnamese one in its national form such as `0912 345 678`. An Admin sees the empty result without **Tạo khách hàng**. Use **Chưa có tên** when the name is missing.

### Create form within the lookup page

```text
Tạo khách hàng

Số điện thoại   [số vừa tra cứu · chỉ đọc]  [Đổi số]
Họ và tên       [                         ]

[Hủy]  [Lưu]
```

Open the form after **Tạo khách hàng** and move focus to **Họ và tên**. Prefill the exact phone value submitted for the empty lookup. **Đổi số** closes the form and focuses the search field with the previous value available to edit. A fresh search is required before creating for the edited value. **Hủy** closes the form and restores the empty result for the completed lookup.

### Customer profile

```text
[Về tra cứu]

Hồ sơ khách hàng
Họ và tên      [Tên hoặc Chưa có tên]
Số điện thoại  [Số điện thoại]
Email          [khi có dữ liệu]
Địa chỉ        [khi có dữ liệu]
```

The actions on the profile and the list of Pets are in [Keep the profile of a Customer](customer-profile.md).

Open the same profile from **Mở hồ sơ** or automatically after a successful create. Address the profile by Customer ID and support a direct visit. **Về tra cứu** restores the last search input and result while the app has them in memory, including the result returned by a successful create. When entering a profile directly or reloading without that in-memory context, the action opens a blank lookup.

Below the lookup, **Tìm theo microchip** finds a [Pet](pet-profile.md) by the 15 digits of its Microchip. It is hidden while the create form is open.

The wireframes use Vietnamese copy. The English locale uses equivalent labels and messages. Both locales keep the same actions and states. Associate field errors with their inputs and announce loading and result changes to assistive technology. [Client languages](../adr/0003-react-for-staff-flutter-for-customers.md)

## Navigation

```mermaid
flowchart TD
  Menu["Staff Web menu"] --> Lookup["Customer lookup"]
  Lookup -->|Match| Result["Customer result"]
  Lookup -->|Empty| Empty["No Customer found"]
  Result -->|Open profile| Profile["Customer profile"]
  Empty -->|Create Customer| Form["Inline create form"]
  Form -->|Cancel| Empty
  Form -->|Change number| Lookup
  Form -->|Created| Profile
  Form -->|Duplicate or uncertain save| Check["Look up the submitted number again"]
  Check -->|Match| Result
  Check -->|Empty| Form
  Profile -->|Back to lookup| Lookup
```

## Screen states

| State | What the employee sees and can do |
| --- | --- |
| Lookup ready | Submit with **Tìm khách** or Enter. Use a required phone field with a 32-character limit. Editing the field clears the prior outcome and any create action until a search succeeds for the edited value. |
| Looking up | The result area shows **Đang tìm…**. Keep the phone available and prevent repeat submission while that search is pending. Apply the result only to the search that is still current. |
| Match or empty | A match shows the Customer result and **Mở hồ sơ**. An empty response shows **Chưa tìm thấy khách hàng với số này.**, and **Tạo khách hàng** to Customer Service Staff only. |
| Invalid phone or failed lookup | For an empty field or an API validation error, show a message by **Số điện thoại**. For a connection or service error, show **Không thể tra cứu.** and **Thử lại**. Keep the input in both cases. |
| Form ready or saving | Require a nonblank name with a 200-character limit. When saving, show **Đang lưu…** and prevent repeat submission. For validation failures, preserve the draft and show errors on the relevant fields. If the phone needs correction, use **Đổi số**. |
| Duplicate number | On `409 duplicate-phone`, look up the submitted number automatically. On a match, replace the form with the existing Customer result, explain that the number is already registered and offer **Mở hồ sơ**. |
| Uncertain save | If the save times out or the result is unknown after a connection or service error, preserve the form and offer **Kiểm tra lại**. This searches the submitted number. On a match, show the existing Customer result with **Mở hồ sơ**. |
| Rechecking the number | While checking after a duplicate or uncertain save, hide **Lưu**. If the lookup fails, retain the draft and offer **Kiểm tra lại**. Restore **Lưu** with the retained draft only after a successful empty lookup. |
| Loading profile | Show **Đang tải hồ sơ…**. On a connection or service error, offer **Thử lại** and **Về tra cứu**. On `404 customer-not-found`, show **Không tìm thấy hồ sơ khách hàng.** and **Về tra cứu**. |
| Sign-In ended or access denied | An expired access token is refreshed without interrupting the employee. When the Sign-In itself has ended, the app goes to Staff Web sign-in. A Veterinarian who opens the flow directly sees an access-denied state. Show the **Khách hàng** menu item only to Customer Service Staff and Admins. |

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| Search and recheck | `GET /api/v1/customers?phoneNumber=<number>` with the phone encoded as a query value. HTTP 200 returns an array with zero or one Customer. The backend accepts common phone formats and returns the normalized number on a match. |
| Save | `POST /api/v1/customers` with `name` and `phoneNumber`. HTTP 201 returns the created Customer and its ID for navigation. The Customer is created without a Customer Account. Only Customer Service Staff may send it. |
| Read profile | `GET /api/v1/customers/{id}` returns the Customer. The name, email and address may be null. |

Use the API's validation and problem codes to distinguish an empty lookup, an invalid phone and a failed request. Use Customer IDs in client navigation. Keep lookup values and drafts in memory while the employee is signed in, and clear them on sign-out and when the [Sign-In ends](staff-sign-in.md). Follow the [REST API boundary](../adr/0004-rest-api-boundary.md) and [phone-number handling rules](../adr/0005-customer-phone-number-handling.md).

## Acceptance criteria

1. A signed-in Customer Service Staff member or Admin can open **Khách hàng** from the menu. The search works across Clinics without a Clinic selection. A Veterinarian has no such menu item and sees an access-denied state when opening the flow directly.
2. Clicking **Tìm khách** or pressing Enter submits one lookup for the current phone. Until it completes, the page shows progress and a repeated submission sends no second request.
3. An existing Customer appears with a name and the returned phone number. `+84912345678` is shown as `0912 345 678`, and a foreign number stays in international form. A missing name displays **Chưa có tên**. **Mở hồ sơ** navigates to the matching Customer by ID.
4. A successful empty lookup exposes **Tạo khách hàng** to Customer Service Staff. An Admin sees the empty result without it. An invalid phone or failed request keeps the input and shows the corresponding recovery action. Changing the input invalidates the previous outcome and its create action.
5. The create form opens inline with the last searched number read-only. **Hủy** returns to the empty result. **Đổi số** returns focus to the lookup field, and create becomes available after an empty lookup for the new number.
6. A blank or whitespace-only name cannot be submitted. The field shows an error. Correcting the name allows one save while repeated submission is blocked during the pending request.
7. After HTTP 201, the app opens the new Customer's profile. **Về tra cứu** shows that Customer as the result for the prior phone instead of restoring the previous empty result.
8. After a duplicate response, a fresh lookup that finds the existing Customer offers **Mở hồ sơ** and sends no further create request.
9. After a save with an unknown outcome, the draft remains visible and **Kiểm tra lại** issues a lookup. A failed lookup keeps the recovery action available. A match shows the Customer, and an empty result restores the ability to save the retained draft.
10. The profile shows name and phone, plus email and address when present. A direct link loads by ID. A missing profile offers a way back to lookup. Returning without a reload restores the prior result. Without retained context it opens a blank lookup.
11. If the access token expires during the flow, the pending request completes after a refresh, and the search, draft and result stay on screen. If the Sign-In has ended, the app returns to sign-in. Phone values appear only in the relevant fields, Customer results and API request. Client routes and diagnostics omit them.
