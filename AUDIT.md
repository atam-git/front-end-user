# Audit of the current Sonic User app

Written for: the product owner and the app developer.

**Source read:** `sonic-user-app/lib` (branch `updates`, read only) and the backend docs in `sonic-back-end/docs`. Every finding names the file it came from. Items marked **to verify** were inferred and must be re-checked in code before the plan relies on them.

**Size:** 49 screen files, about 12,100 lines, plus widgets under `utils/widgets/screenWidgets/`. State uses `flutter_bloc` and `provider`. Maps use Google Maps. Calls use Agora. Chat and bids use Firestore. Payments use Flutterwave. Sign-in supports email or phone, Google, Apple and Facebook.

---

## 1. Screen inventory (what exists today)

Routes are in `lib/routes.dart`.

### Entry and auth

| Route | Screen | What it does |
|---|---|---|
| `/` | `intro_screen`, `onboard_screen`, `splash_screen` | Splash, three onboarding slides ("Flexible Payment", "Quick Delivery", "Real time Tracking"), then Login or Sign up. Auto-forwards to `/home` when a token is stored |
| `/sign-up` | `sign_up_screen` | Two tabs: email or phone. Social buttons for Apple, Facebook, Google. Terms and Privacy links |
| `/sign-up/verify-otp` | `verify_otp_screen` | Six-digit code, resend, spam-folder hint |
| `/sign-up/provide-details` | `sign_up_provide_details` | Full name, password, confirm password |
| `/sign-up/success-verify` | `success_verify_screen` | "Signup Successful", waits 2 seconds, then goes to **Login** |
| `/login` | `login_screen` | "Email/Phone number" and password, forgot password, social buttons |
| `/forget-password`, `/forget-password/link`, `/forget-password-form` | three screens | Email, "Password Sent", reset form reached from an emailed deep link |

### Home and discovery

| Route | Screen | What it does |
|---|---|---|
| `/home` | `home_screen` with `home_app_bar`, `home_content`, `home_bottom_navigation_bar` | Header "What are you sending today?", voucher card, a grid of 12 service tiles (3 per row), bottom nav **Home, Order, History, Profile** |
| `/home/notification` | `notification_screen` | Notification list. Includes a delivered-package confirmation action |
| `/home/voucher` | `voucher_screen` | "Your Voucher", empty state "There are no vouchers yet" (route is commented out in `routes.dart`, but the screen is reached from the Send screen) |

The 12 tiles (`home_content.dart`, `captionList`): Delivery, Food, Grocery, Gadget, Pharmacy, Flowers, Baby, Personal care, Packages, Retail, Supermarket, Beverage.

- **Delivery** and **Packages** look up a package category from the API by label and open the Send flow. If none matches, a "Coming Soon" alert appears.
- **Every other tile** opens `/home/food` with a `businessType` (food maps to `restaurant`; others map to the matching backend business type) and a title such as "Gadget Vendors Near You".

### Send a package (bidding flow)

| Order | Route | Screen | What it does |
|---|---|---|---|
| 1 | `/home/send` | `send_screen` with pickup and destination widgets | Pickup and destination search, saved addresses, "Destination History", voucher banner, "Get started" |
| 2 | `/home/send/package-details` | `package_details_screen` | Package size carousel ("Please choose package size"), category, description, sender and receiver name and phone, "Offer your fare here", insurance toggle |
| 3 | `/home/send/receiver-details` | `receiver_details_screen` | A summary screen: Pickup Address and Landmark, Sender and Phone, Delivery Address and Landmark, Insurance, Offered Fare |
| 4 | `/home/find-messenger` | `find_messenger_screen` | "Finding Messenger" with a map. Drivers answer through Firestore. "Raise fare", "Accept", "Decline", "No driver accepted your offer", "Messenger Selected!" |
| 5 | `/home/find-messenger/pay-with` | `pay_with_screen` | "Checkout": price breakdown (Base fare, Delivery fee, Service fee, Discount, Total), voucher code entry, payment method (Credit or debit card, Bank Transfer NIP), a phone number "for verification" |
| 6 | `/home/find-messenger/pay-with/otp` | `pay_otp_screen` | "Verify Phone Number", "Enter Verification Code", "Verify & Pay" |
| 7 | `pay-success` or `pay-cancel` | two screens | "Payment Successful" with "Track Messenger" and "Track Order", or "Payment Canceled" (copy reads "Canceled paid your order") |
| 8 | `/home/deliver` | `deliver_screen` | Live delivery view with statuses Pick Up, In Transit, Delivered, plus call, chat and cancel |
| 9 | `/home/deliver/call`, `/chat`, `/cancel` | three screens | Agora call, Firestore chat, cancel with reason list |
| 10 | (rate driver) | `rate_driver_screen` | Rating plus review (route is commented out in `routes.dart`; to verify how it is reached) |

### Order from a business partner (vendor flow)

| Route | Screen | What it does |
|---|---|---|
| `/home/food` | `food_home_screen` | "Food Vendors Near You", search ("Search restaurants, menu, or etc"), chips (Open Now, Top Rated, Price Low, Fast Delivery) |
| `/home/food/vendor` | `food_vendor_screen` (916 lines) | Menu, "Search menu", "View Cart". Errors: vendor not found, vendor unavailable, no menu |
| `/home/food/checkout` | `food_checkout_screen` | "Your Cart", Subtotal, "Proceed to Checkout" |
| `/home/food/payment` | `food_payment_screen` (1,495 lines, the largest file) | Order Type (**Delivery** or **Pickup** labels exist), receiver name and phone, delivery address search, landmark, "Get Delivery Fee", then "Proceed to Payment" |
| `/home/order/track` | `track_order_screen` | "Track Order": status timeline, vendor and driver blocks, pricing block, **verification code cards** ("Show this code to the vendor", "Give this code to the driver"), "Cancel order" with reason. Polls with a timer |

### Orders, history, profile

| Where | Screen | What it does |
|---|---|---|
| Bottom nav **Order** | `order_screen` | Three tabs: Pending, In Transit, Delivered. Cards show "Order No:", "Delivery Address:", "Delivery Date:", "Delivery Status:", "Rider's Name:", "Track package", "Rate Messenger", "Load More" |
| Bottom nav **History** | `history_screen` | Tabs: All, Delivered, Cancelled. Cancelled cards have "Find Messenger" (reorder) |
| Bottom nav **Profile** | `profile_screen` with `profile_buttons` | Account: Edit Profile, Change Password, Delivery Address, Payments, Notification. Other: "Refer and earn ₦1000", "Help & FAQs", Log out, Delete account |
| Profile sub-screens | edit identity, change email, change password, delivery address list and form, payments list and add card, referral | Standard account management |

---

## 2. What the app already does well (keep)

| # | Keep | Source |
|---|---|---|
| 1 | Brand red `#ED1B24` as primary, DM Sans typeface, rounded cards | `utils/theme/custom_theme.dart` |
| 2 | Package bidding: the customer offers a fare, messengers answer, the customer can raise the fare and choose | `finding_map.dart`, `found_map.dart`, `PACKAGE_DELIVERY_USER_APP.md` |
| 3 | Sign-in with email or phone in one field; Google, Apple, Facebook | `login_content.dart` |
| 4 | Welcome voucher auto-assigned and shown at checkout | `VOUCHER_FRONTEND_GUIDE.md`, `send_voucher.dart` |
| 5 | Cancellation with reason and a clear fee rule (30% after 5 minutes of driver acceptance) | `cancel_deliver_screen.dart` |
| 6 | Order tracking now polls and shows the handover codes | `track_order_screen.dart` (`_pollTimer`) |
| 7 | Typed vendor categories mapped to backend `business_type` | `home_content.dart` |
| 8 | Referral (₦1000), saved delivery addresses, saved cards | profile screens |
| 9 | Insurance option with its refund rule | `package_details_form.dart` ("60% refundable after 3 weeks of confirmed delivery") |

---

## 3. What is wrong today (friction audit)

Each item says why it matters to a customer.

### Navigation and structure

1. **Two tabs for one idea.** *Order* (active) and *History* (past) are separate bottom tabs with near-identical cards and three sub-tabs each. A customer looking for "my parcel" has to guess which tab. (`order_screen.dart`, `history_screen.dart`)
2. **Two products behind one home.** Package delivery and business-partner ordering are different journeys, but the home grid mixes them as 12 equal tiles. The route for every vendor type is called `/home/food`, and the default title says "Food Vendors Near You". (`home_content.dart`, `routes.dart`)
3. **Dead tiles.** Tiles whose package category does not exist in the API show a "Coming Soon" alert only after tapping. The customer cannot tell which tiles work. (`home_content.dart`)
4. **No place for "what is happening now".** An active order is only found by switching tabs. Home has no active-order card.
5. **Notifications are a bell on Home only.** Tapping a push notification for a vendor order does not navigate to the order (documented in `VENDOR_DELIVERY_USER_APP.md` known issue 5; **to verify** against the current app).

### Sending a package

6. **Four screens before any price is seen.** Where (1), package (2), summary (3), finding messenger (4). The customer enters sender and receiver names and phones on screen 2 and sees them again on screen 3.
7. **The customer must invent a fare.** "Offer your fare here" has no guidance, no suggested range and no distance-based estimate shown first. A low offer simply gets no answers.
8. **Size picker is a carousel** sized at 30% of screen width per item (`itemExtent`), which hides options off-screen. The labels "Fits in a Box / Car / Laptop Bag" appear on the map screens, not where the size is chosen.
9. **Sender details are typed every time**, although the account already has name and phone.
10. **Waiting has no shape.** "Please wait while we find messengers" gives no time expectation, no count of drivers reached, and no clear fallback when none accept beyond a message.

### Paying

11. **Payment asks for a phone number "for verification" and then an OTP** (`pay_with_phone_number_verification.dart`, `pay_otp_screen.dart`). The account already has a verified phone or email. This is an extra step on the most sensitive screen.
12. **Voucher is handled twice.** The backend applies a welcome voucher automatically at checkout, while the app still shows a manual "Enter voucher code" field with Apply. Two mental models on one screen.
13. **Price breakdown is long and arrives late.** The full breakdown (Base fare, Delivery fee, Service fee, Discount, Total, "What's included?") appears at checkout, after the customer committed time to the flow. (`pay_with_price.dart`, 922 lines)
14. **Payment and confirmation can disagree** (backend doc, vendor flow issue 11): success UI may show after a failed confirmation. Needs backend and app attention.
15. **Copy errors:** "Canceled paid your order", "Please choose on of the payment method", "Permission microfon needed", "Forget password".

### Business-partner orders

16. **The app cannot create pickup orders.** The Order Type labels exist in the payment screen, but the backend doc (known issue 1) says checkout never sends `is_pickup`. **To verify** in `food_payment_screen.dart` before the plan relies on it.
17. **Delivery fee is requested by a button** ("Get Delivery Fee", then "Delivery fee updated. Tap again to proceed."). The customer taps twice and the total changes in between.
18. **Cancel after payment is only reachable on the track screen**, and the Order list shows a second, separate cancel dialog (`order_in_pending.dart`) with its own wording.
19. **No idempotency key sent**, so a double tap or retry can create a second order (backend doc, known issue 7; **to verify**).

### Tracking and trust

20. **Tracking is split.** Package orders track in `/home/deliver`, business-partner orders in `/home/order/track`. Different layouts, different words, different status names.
21. **Status vocabulary is raw.** Backend values (`PENDING`, `CONFIRMED`, `READY`, `PICKUP`, `IN_TRANSIT`, `DELIVERED`) appear as tab names and labels, and mean different things for package and vendor orders.
22. **Handover code is explained only by two small strings** ("Show this code to the vendor", "Give this code to the driver"). A customer who has not met a handover code before is not told why.
23. **Phone icons with empty callbacks** on the track screen (backend doc known issue 4; **to verify**).

### Account

24. **Sign-up ends in a forced second login.** After OTP and details, "Signup Successful" waits 2 seconds, then sends the customer to **Login** to type credentials again. (`success_verify_screen.dart`)
25. **Social and OTP buttons use mixed wording:** "Continue" on several different steps with different meanings.
26. **Profile mixes account and marketing.** Notification, Payments and Delivery Address sit beside "Refer and earn ₦1000" and "Help & FAQs" with no grouping hierarchy beyond the headings "Account" and "Other".
27. **"Help & FAQs" opens an external page** (`launch_url`), outside the app.
28. **Light theme only.** No dark or system theme (**to verify**: no `ThemeMode` found in `main.dart` or `app.dart`).
29. **Delete account exists**, which store policy requires, but it is a profile row with no explanation of what is deleted.

### Technical hygiene worth fixing in the redesign

30. A registered but unreachable "food success" screen with fake data (backend doc, known issue 6; **to verify** it is still there).
31. The largest files mix UI, networking and state (`food_payment_screen.dart` 1,495 lines, `pay_with_price.dart` 922, `initial_map.dart` 948, `finding_map.dart` 867). That is a reason the flows are hard to change and a reason the handoff must describe behaviour, not widgets.

---

## 4. What the backend offers that the app does not use yet

To be confirmed in `BACKEND-REQUESTS.md`. Candidates found while reading the docs:

| Capability | Source | Design use |
|---|---|---|
| `x-idempotency-key` on vendor order creation | `VENDOR_DELIVERY_USER_APP.md` | Safe retry, no duplicate orders |
| `is_pickup` on vendor orders (backend supports pickup; customer gets a 4-digit code for the vendor) | same | Delivery or Pickup toggle at checkout |
| Server-side delivery fee preview (`POST /order/estimate-delivery-fee`) | `estimate-delivery-fee.controller.ts` | Show fee as soon as address is chosen, no "tap again" |
| Admin-managed pricing (base fee, per-km, service fee, radius), now served from the database | `pricing.service.ts` (this project) | Show true fee and radius limit before checkout |
| Notification types with deep-link data | `VOUCHER_FRONTEND_GUIDE.md`, notification controller | Tap a push, land on the order |
| Public contact message endpoint | `POST /api/contact` (new) | In-app "Contact us" instead of an external page, if wanted |
| Cancellation refund rules | `PACKAGE_DELIVERY_USER_APP.md` | Show the refund or fee before the customer confirms |

---

## 5. Things to verify before the plan is final

1. Whether `food_payment_screen.dart` sends `is_pickup` today.
2. Whether notification taps now route to orders.
3. Whether `rate_driver_screen` and `voucher_screen` are reachable, given their routes are commented out in `routes.dart`.
4. Which package categories exist in production (the "Coming Soon" tiles depend on it).
5. The real behaviour of payment confirmation failures on the vendor flow.
6. Whether the app has any offline handling (`internet_connection_checker_plus` is a dependency).
7. Real size of the package category and size lists from `GetAllCategoryEvent`.
