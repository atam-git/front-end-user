# Data map: where every prototype value comes from in the backend

Written for: the app developer and the backend developer.

The prototype's mock data is not invented. Every table, field name, enum value, status, label and sample record below was read from `sonic-back-end` (Prisma schema, controllers, seed and the built-in demo account handlers). Field names are kept exactly as the API returns them (snake_case), so the Flutter models can be written from `js/mock-data.js` directly.

**Primary sources**

| Source | What it gives |
|---|---|
| `prisma/schema.prisma` | Tables, fields, enums |
| `src/demo/demo-data.ts` and `demo-handlers.ts` | **Real response shapes** for the user endpoints (orders, history, vendor orders, items, tracking, notifications, vouchers, cards, addresses, referral). The demo account answers with these on the live API |
| `src/controllers/vendor/browse/browse.controller.ts` | Partner list, partner detail, menu |
| `src/controllers/order/*.ts` | Estimate fee, create order, cancel, review |
| `src/seed/**` | Real category labels, package sizes, vouchers, Lagos addresses, partner templates, FAQs |
| `docs/PACKAGE_DELIVERY_USER_APP.md`, `VENDOR_DELIVERY_USER_APP.md`, `VOUCHER_FRONTEND_GUIDE.md` | Flow rules and known inconsistencies |

## 1. Enums (copied exactly)

| Enum | Values | Used for |
|---|---|---|
| `OrderStatus` | PENDING, DRIVER_SELECTED, IN_PAYMENT, CONFIRMED, ACCEPTED, PREPARING, READY, PICKUP, IN_TRANSIT, DELIVERED, CANCELLED, DRIVER_CANCELLED, REJECTED | `order.order_status` (vendor endpoints return it lower case) |
| `DispatchStatus` | IDLE, SEARCHING, ASSIGNED, FAILED | `order.dispatch_status` |
| `OrderType` | PACKAGE, VENDOR | `order.order_type` |
| `OrderPaymentStatus` | UNPAID, PAID, REFUND_PENDING, REFUNDED | `order.payment_status` |
| `PaymentStatus` | PENDING, FAILED, SUCCESS, REFUNDED | `payment.status` |
| `CancelBy` | USER, DRIVER, VENDOR | `order.cancel_by` |
| `BusinessType` | restaurant, pharmacy, shop, grocery, gadget, flowers, baby, personal_care, beverages, other | `vendor.business_type` |
| `LabelAddress` | Home, Work, Other | saved addresses |
| `Provider` | FACEBOOK, GOOGLE, APPLE, CREDENTIALS | `user.provider` |
| `ReferralStatus` | PENDING, EARNED | referral rows |
| `SpiceLevel` | mild, medium, hot, very_hot | `menu_item.spice_level` |
| `DayOfWeek` | store hours day | `vendor_store_hours.day` |

## 2. Tables to prototype collections

| Prototype collection (`mock-data.js`) | Table(s) | Fields used |
|---|---|---|
| `user` | `User` via `GET /user/me` | `public_id` (as `id`), `first_name`, `last_name`, `email`, `phone`, `picture`, `UserVoucher`, `welcome_voucher_used`, `created_at`; plus `referral_code`, `is_verified`, `provider`, `otp_verified` |
| `categories` (package) | `Category` | `id`, `label`, `icon_url`. Seeded labels: Delivery, Food, Grocery, Gadget, Health, Flower, Baby, Skincare, Package, Retail, Convenience, Beverage |
| `packageSizes` | `PackageSize` via `GET /package/package-size` | `id`, `label`. Seeded: **Fits in a Box**, **Fits in a Laptop Bag**, **Fits in a Car** |
| `partnerTypes` | `BusinessType` enum | the 10 values, mapped to display labels |
| `partners` | `Vendor` + `VendorAddress` + `VendorStoreHours` + `Review` via `GET /vendor/browse` | `id`, `name`, `business_type`, `additional_business_types`, `logo_url`, `is_open`, `open_status`, `opens_at`, `is_favorite`, `rating`, `review_count`, `minimum_order`, `latitude`, `longitude`, `distance_km`, `delivery_fee`, `address.landmark_address`. Detail adds `description`, `is_accepting_orders`, `max_orders_per_hour`, `store_hours[]`, `category_count` |
| `menu` | `MenuCategory` + `MenuItem` via `GET /vendor/browse/:id/menu` | category: `id`, `name`, `description`, `image_url`, `display_order`. Item: `id`, `name`, `description`, `price`, `image_url`, `in_stock`, `preparation_time_minutes`, `calories`, `is_vegetarian`, `is_vegan`, `is_gluten_free`, `is_spicy`, `spice_level`, `allergens`, `variants`, `add_ons` |
| `orders` | `Order` + `OrderItem` + `Payment` | See section 3 |
| `senderAddresses` | `SenderAddress` via `GET /user/get-all-address` | `id`, `public_id`, `sender_label`, `sender_name`, `sender_phone`, `pickup_address`, `landmark_address`, `location_id` |
| `receiverAddresses` | `ReceiverAddress` via `GET /user/get-all-receiver-address` | `receiver_label`, `receiver_name`, `receiver_phone`, `dropoff_address`, `landmark_address`, `location{latitude,longitude}` |
| `cards` | `Card` via `GET /user/card` | `id`, `first_6digit`, `last_4digit`, `issuer`, `country`, `type`, `expiry`, `is_default` (the token is never shown) |
| `vouchers` | `UserVoucher` + `Voucher` via `GET /user/voucher` | `id`, `voucher_id`, `remaining`, `name`. Welcome voucher: name `sonic-welcome-voucher`, ₦1,000 seeded; the demo account shows ₦1,500 remaining |
| `notifications` | `NotificationUser` via `GET /user/notification` | `id`, `type` (`DELIVERED`, `BROADCAST`, …), `title`, `message`, `is_read`, `order_id`, `created_at` |
| `referral` | `User.referral_code`, `Referral` via `GET /user/referral`, `/referral-history` | `code`; history rows `id`, `referee_id`, `referee_name`, `status`, `created_at`. UI shows ₦1000 per referral |
| `favorites` | `FavoriteVendor` via `GET /user/favorite-vendors` | `vendor_id` |
| `reviews` | `Review` via `POST /order/review` | `driver_rating`, `driver_comment`, `vendor_rating`, `vendor_comment` |
| `faqs` | `FAQ` | `category`, `question`, `answer` (seed templates: General, Account, Orders, Payments…) |
| `contactInfo` | `ContactInfo` (singleton) | `phone`, `email`, `business_hours`, `saturday_hours`, `sunday_hours` |
| `pricing` | `PlatformSettings` (new, admin-managed) | `platform_min_order`, `base_delivery_fee` (1200), `per_km_after_2` (250), `max_delivery_radius_km` (15), `service_fee` (450) |

## 3. Orders

Two shapes exist today. The prototype keeps both and unifies only what the customer sees.

**Package order** (`order_type: PACKAGE`): `order_id`, `order_number`, `order_status`, `dispatch_status`, `verification_code` (4 digits, set at pickup), `package` (`category`, `package_size`, `description`, `is_asuranced`, `offer_price`, `image_url`), `sender_address`, `receiver_address`, `delivery_fee` (the mover's offer), `service_fee`, `price_fees`, `discount`, `driver` (public id, name, phone, picture, vehicle), `proof_delivery`, `cancel_reason`, `cancel_by`. Bids live in Firestore `orderRequest/{order_id}` with states `waiting`, `found`, `selected`, `missed`, `declined` and an optional counter `offer`.

**Partner order** (`order_type: VENDOR`): `order_id`, `order_number`, `order_status`, `payment_status`, `is_pickup`, `vendor{id,name,phone,logo_url,address,location}`, `items[]` (`id`, `name`, `quantity`, `unit_price`, `total_price`, `add_ons`, `special_instructions`), `pricing{subtotal,delivery_fee,service_fee,vat,discount,total,amount_paid,voucher_restored}`, `delivery{address,landmark}`, `prep_time_minutes`, `verification_code`, `timeline[]`, `driver`.

**Timeline labels** returned by `GET /user/order-track/:order_id` (kept verbatim in the prototype): "Order placed", "Payment confirmed", "Business Partner accepted", "Preparing your order", "Ready for pickup" (delivery) or "Ready for collection" (pickup), "Mover picking up", "Delivered" or "Collected". These already say **Business Partner** and **Mover**, which settles the naming question (see `PLAN.md` Q1).

**Pricing facts used by the prototype**

- Partner delivery fee = `base_delivery_fee + max(0, ceil(distance_km) - 2) * per_km_after_2`, refused beyond `max_delivery_radius_km`. Service fee is flat.
- `price_fees = items_subtotal + delivery_fee + service_fee` (VAT shows as a separate line in the demo shapes).
- The welcome voucher applies to **items subtotal** on partner orders (`applies_to: "items_subtotal"`) and is capped at the **delivery fee** on package orders so the service fee stays.
- Cancellation: package orders show a 30% fee after 5 minutes of mover acceptance (current app copy). Partner orders cancel through `PUT /order/cancel-vendor-order`.
- Insurance copy: 60% refundable after 3 weeks of confirmed delivery (current app copy).

## 4. Endpoints each screen uses

| Screen | Endpoints |
|---|---|
| Sign up, OTP, details | `POST /auth/user/select-method-register`, `/resend-otp`, `/verify-otp`, `/complete-registration` (and `/google`, `/apple`) |
| Login, forgot, reset | `POST /login`, `/reset-password-request`, `/reset-password`, `POST /refresh-token` |
| Home | `GET /user/me`, `GET /category`, `GET /user/total-voucher`, `GET /order` (active), `GET /user/notification` |
| Send: where | `GET /search/search-location`, `GET /user/get-all-address`, `GET /user/get-all-receiver-address` |
| Send: what, who, price | `GET /category`, `GET /package/package-size`, `POST /order/create-order` (multipart). **`image_package` is required by the backend today** |
| Send: finding | `GET /order/firestore-order/:id`, `GET /order/get-nearest-drivers/:id`, `PUT /order/update-price`, `PUT /order/user-accept-driver`, `PUT /order/user-decline-driver` |
| Partners | `GET /vendor/browse?business_type=&lat=&lng=&search=`, `GET /vendor/browse/:id`, `GET /vendor/browse/:id/menu`, favourites endpoints |
| Checkout | `POST /order/estimate-delivery-fee`, `POST /order/create-vendor-order` (`is_pickup`, `x-idempotency-key`) |
| Pay | `GET /user/voucher/check`, `POST /user/payment`, `POST /user/payment/confirm`, `GET/POST /user/payment-otp`, `POST /user/payment/validate-charge`, `GET /user/card`, `POST /user/add-card` |
| Order screen | `GET /user/order-track/:id`, `GET /user/order-items/:id`, `GET /order/detail`, `GET /order/get-route/:id`, Firestore live position, `PUT /order/cancel`, `PUT /order/cancel-vendor-order`, `POST /user/chat`, `POST /user/initiate-call` |
| Orders | `GET /order` (groups PENDING, IN_TRANSIT, DELIVERED), `GET /order/history` (ALL, DELIVERED, CANCELLED), `GET /user/vendor-orders` |
| Rate | `POST /order/review` |
| Refund | `POST /order/refund-request`, `POST /user/payment/refund` |
| Offers | `GET /user/voucher`, `GET /user/referral`, `/referral-history`, `POST /user/referral-claim` |
| Account | `PUT /user/edit-profile`, email change (`/otp-edit-email`, `/complete-edit-email`), `PUT /user/edit-password`, address CRUD, cards, `POST /user/logout`, `DELETE /auth/user/account` |

## 5. Demo account behaviour to copy in the prototype

The backend's own demo account (`demo-account.ts`) is read-only for money and account changes (`403 DEMO_ACCOUNT_READ_ONLY`). The prototype's demo panel mirrors that: browsing is free, everything is simulated locally, nothing persists beyond the browser.

## 6. Places where the prototype goes beyond the backend

Anything the prototype shows that the backend cannot do today is labelled in the demo panel and listed in `BACKEND-REQUESTS.md` (section "Recommended additions"). Nothing outside that list is faked silently.


## 7. Fields and endpoints added after the first build

| Prototype field or action | Backend source | Notes |
|---|---|---|
| `vendor_confirmed_pickup_at` on an order | `Order.vendor_confirmed_pickup_at` | Set when the business confirms the mover took the order. Until then the customer sees "waiting for the business to hand it over". |
| `rejection_reason` (out_of_stock, too_busy, closed, other, timeout) | `RejectionReason` enum, `Order.rejection_reason` | Mapped to a sentence on the customer screen. `timeout` comes from `vendor-order-timeout.job.ts` (10 min unanswered, 60 min unprepared). |
| `dispatch_status` IDLE, SEARCHING, ASSIGNED, FAILED, and `dispatch_attempts` | `DispatchStatus` enum, `dispatch_attempt_count` | FAILED after 10 attempts. Prototype shows "No mover yet". |
| `verification_code` | Generated at order creation (`create-vendor-order.controller.ts`) | The customer gives it to the mover. The mover types it to deliver. For pickup, the business types it (`complete-pickup`). |
| Chat thread and unread count | `POST /user/chat`, messages from Firestore | No read receipts or attachments in the backend. |
| Refund request: `refund_request { reason, items, amount, review }` | `POST /order/refund-request` | After delivery only. Items subtotal only. Over ₦5,000 or a user with a 10% refund rate goes to admin review. Reasons: missing_item, wrong_item, spoiled_or_cold, allergic_reaction, safety_issue, not_delivered, delivery_fraud, other. The prototype hides `delivery_fraud` (it is for support). |
| `tickets` (generic reports) | Needs B18 | Prototype only. The vendor `SupportTicket` model exists, no user endpoint. |
| `permissions.location`, `permissions.notifications` | Device, not backend | The app sends the FCM token (`getFcmTokenUser` is the backend lookup). |
| `settings.push_*` | Needs B21 | Prototype only. |
| Category images (10) | Original assets in `sonic-user-app/lib/assets/images`, redrawn in the new style | Mapped to `BusinessType`. `other` uses the parcel. |

### Places where the prototype goes beyond the backend (additions to section 6)
- Track tab and its unread count (client only).
- "No mover yet" cancel with refund (B23), "Send the code to the receiver" (B24), receiver tracking link (B15), wrong-code lockout (B25), receiver unreachable (B26).
