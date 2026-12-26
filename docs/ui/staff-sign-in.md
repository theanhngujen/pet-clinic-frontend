# Sign In to Staff Web

Admins, Veterinarians and Customer Service Staff sign in to React Staff Web with a username and password. The application shell then shows who is signed in and the menu of their role. Several employees may share one computer at the front desk, and the backend records who took a payment, gave a Manual Discount or recorded a Refund, so the shell always shows whose Sign-In is in use. [Sign-In rules](../adr/0004-rest-api-boundary.md#sign-in)

## Wireframes

### Sign-in

```text
Pet Health                                             [EN]

Đăng nhập
Tên đăng nhập   [                         ]
Mật khẩu        [                         ]

[Đăng nhập]
```

### Application shell

```text
Pet Health      Khách hàng                             [EN]
                                    [Tên đăng nhập]
Khách hàng      ...                 [Vai trò] · [Clinic]
                                    [Đổi người dùng]
```

Show the username, because the API holds no other name for a staff member. An Admin belongs to no Clinic, so only the role is shown. **Đổi người dùng** signs the current person out and opens the sign-in form. It is the only sign-out action.

### Home of a role without features

```text
Xin chào, [Tên đăng nhập]
[Vai trò] · [Clinic]

Chưa có chức năng nào cho vai trò của bạn.
```

## Where each role starts

| Role | Menu | First page |
| --- | --- | --- |
| Customer Service Staff | **Khách hàng** | [Customer lookup](customer-lookup.md) |
| Admin | **Khách hàng** | [Customer lookup](customer-lookup.md), without the create action |
| Veterinarian | None yet | The home above |

After a direct visit, or when a Sign-In has ended on a page, open that page once the person has signed in, if their role may see it. After **Đổi người dùng**, open the first page of the new person's role.

## Language

The app starts in Vietnamese. The language button is on the sign-in page and in the shell, and the browser remembers the choice for everyone who uses it.

## Screen states

| State | What the employee sees and can do |
| --- | --- |
| Starting | On a page load the app refreshes to find out whether someone is signed in. Show **Đang tải…** until the answer. `invalid-refresh-token` opens the sign-in form. A connection or service error shows **Không kết nối được máy chủ.** and **Thử lại**. |
| Sign-in ready or pending | Require both fields. Submit with **Đăng nhập** or Enter. While the request is pending, show **Đang đăng nhập…** and prevent repeat submission. |
| Wrong credentials | On `invalid-credentials`, show **Tên đăng nhập hoặc mật khẩu không đúng.**, keep the username, clear the password and focus it. |
| Failed sign-in | On a connection or service error, show **Không thể đăng nhập.** and keep both fields. |
| Sign-In ended | Clear Customer data and drafts from memory, open the sign-in form and show **Phiên đăng nhập đã hết hạn.** |
| Switching user | Clear Customer data and drafts from the screen and from memory at once. If the sign-out request fails, show **Chưa đăng xuất được.** and **Thử lại** instead of the sign-in form, because a reload would still sign the previous person in. |
| Another tab | A sign-in or sign-out in one tab applies to every open tab of the app, so no tab shows one person while the API records another. |

## API integration

| Interaction | Request and expected outcome |
| --- | --- |
| Sign in | `POST /api/v1/auth/staff/sign-in` with `username` and `password`. HTTP 200 returns the access token and sets the refresh cookie. |
| Start and stay signed in | `POST /api/v1/auth/staff/refresh` without a body. HTTP 200 returns the next access token. |
| Who is signed in | `GET /api/v1/staff/me` returns `username`, `role` and `clinicId`, which is null for an Admin. `GET /api/v1/clinics/{id}` gives the name of the Clinic. |
| Switch user | `POST /api/v1/auth/staff/sign-out` without a body. HTTP 204 ends the Sign-In and removes the cookie. |

Never keep the password after the request, and keep usernames and passwords out of logs and diagnostics.

## Acceptance criteria

1. A person with the right username and password reaches the first page of their role. The shell shows their username, role and Clinic, and an Admin has no Clinic.
2. Wrong credentials show one message that does not tell which of the two is wrong. The username stays and the password is cleared.
3. After a page reload a signed-in person is still signed in and stays on the same page.
4. An access token that expires while someone works is refreshed without a visible interruption. Requests that fail together cause one refresh.
5. When the Sign-In has ended, the app opens the sign-in form, and Customer data and drafts are gone. Signing in opens the same page again if the role may see it.
6. **Đổi người dùng** ends the Sign-In, clears Customer data and drafts and opens an empty sign-in form. After a reload nobody is signed in.
7. When the sign-out request fails, the app says so, offers **Thử lại** and shows no Customer data.
8. After another person signs in on one tab, every other open tab shows that person too.
9. A Veterinarian sees the home without a **Khách hàng** menu item.
10. The app starts in Vietnamese. After a switch to English and a reload, the sign-in form and the shell are in English.
