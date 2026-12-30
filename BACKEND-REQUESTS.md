# Backend changes requested for the Sonic User app redesign

Written for: the backend developer and the product owner.

**Status:** draft, nothing started. This list comes from reading the User app and the backend docs, not from testing production. Each request says what to verify first. Rule from the Mover project: **requests are additive; the live apps must keep working until the new app ships.** No request here may change an existing response in a way the current app would misread.

Priority: **P0** blocks a core redesigned flow, **P1** improves it clearly, **P2** nice to have.

---

## P0

### B1. Price estimate for a package before the customer commits

- **Why:** the redesign shows an estimated price range and a suggested fare as soon as pickup and drop-off are set. Today the customer invents a fare. The existing `POST /order/estimate-delivery-fee` works only for business-partner orders (it takes a vendor id).
- **Ask:** an endpoint that takes pickup and drop-off coordinates (and optionally package size or category) and returns `distance_km`, `suggested_fare`, `min_fare`, `max_fare`, `service_fee`, and whether the route is within the service area.
- **Notes:** reuse `pricing.service.ts` (admin-managed base, per-km and service fee). Decide whether package fares follow the same formula as partner orders (open question for the owner). Customers can still offer their own fare inside the allowed range.
- **Safe to ship now:** yes, new endpoint.

### B2. Safe retries on order creation

- **Why:** a double tap or flaky network must not create two orders. The vendor order endpoint supports `x-idempotency-key`, but the app does not send it (verify in `food_payment_screen.dart`). The package create endpoint should support the same.
- **Ask:** confirm vendor behaviour, add the same header to package order creation, and document the response on a repeated key.
- **Safe to ship now:** yes (additive). The app sends the header only after its next release.

### B3. Payment confirmation and result must agree

- **Why:** the vendor audit lists cases where the app can show success while the order stays unpaid (confirmation catches an error, or the charged amount omits the service fee).
- **Ask:** one authoritative `GET` for payment status per order, and a clear `payment_status` plus `amount_expected` in the create-payment response, so the new Review-and-pay screen can show the true total and the true result.
- **Safe to ship now:** the status endpoint yes; fixing the confirm logic needs care and tests before release.

---

## P1

### B4. One customer-facing status for every order

- **Why:** package and partner orders use different `order_status` and `dispatch_status` combinations, and package payment briefly writes `CONFIRMED` then `READY`. The redesign shows one vocabulary (Finding a messenger, Waiting for the partner, Preparing, Ready, On the way, Delivered, Cancelled).
- **Ask:** add `customer_status` (stable code) and `customer_status_label` to order list, detail and tracking responses, computed on the server from the existing fields. Keep existing fields unchanged.
- **Safe to ship now:** yes (additive).

### B5. Which categories and partners are available

- **Why:** today some home tiles show "Coming Soon" only after a tap. The redesign shows only categories that work.
- **Ask:** a lightweight endpoint (or fields on the existing categories call) returning each business type with `available: true/false` and a `partners_nearby` count for a given location.
- **Safe to ship now:** yes.

### B6. Notification payload with a deep link

- **Why:** tapping a push should open the Order screen for that order. The vendor audit says taps only handle an unrelated call case (verify in the current app).
- **Ask:** every order notification carries `order_id`, `order_type` (PACKAGE or VENDOR) and `type` (stable code). Document the list in one place, like the Mover's notification types.
- **Safe to ship now:** yes if added as extra data keys.

### B7. Help content for the app

- **Why:** "Help and FAQs" opens an external page today. The redesign puts help in the app.
- **Ask:** FAQ list endpoint with an `audience` field (user, vendor, mover) so each app gets its own questions (the FAQ table has no audience field today and returns every row). Plus the support contact details already managed in the admin Support page.
- **Safe to ship now:** yes. Needs an admin way to tag existing FAQs, and real content (the local database has none).

### B8. Cancellation cost preview

- **Why:** the redesign shows the cost of cancelling before the confirm button.
- **Ask:** `GET` for an order returns `cancellation: { allowed, fee_amount, fee_percent, refund_amount, reason_text }` computed with the same rules the cancel endpoint applies.
- **Notes:** the vendor audit says payment responses call the service fee non-refundable while cancelling at `PENDING` refunds it. Decide the true rule first.
- **Safe to ship now:** yes (additive), after the rule is confirmed.

### B9. Public pricing rules

- **Why:** the app should show the maximum delivery distance, the minimum order and the service fee from the server, not hard-coded values.
- **Ask:** a public read-only `GET` that returns the pricing settings the admin Pricing page controls (base fee, per-km after 2 km, service fee, minimum order, maximum radius).
- **Safe to ship now:** yes.

---

## P2

### B10. Active order summary for Home

One call returns the customer's active orders (id, type, `customer_status`, ETA, messenger name) and the unread notification count, so Home can show the active-order card and bell badge without several calls.

### B11. Reorder helper

An endpoint (or documented client behaviour) that returns the pieces of a past order needed to start a new one: addresses, receiver, package category, partner and items. Items must be re-priced, and unavailable items flagged.

### B12. Receipt

`GET /order/:id/receipt` returning a printable summary (and optionally a PDF link).

### B13. Recent receivers

Return the last few distinct receivers (name and phone) for the user, so the Who step can offer them.

---

## Recommended additions (new screens in the prototype)

The prototype includes screens the current app does not have (see `PLAN.md` section 4.3). These are the backend items they need. Everything the prototype shows that the backend cannot do today is simulated and clearly labelled in the demo panel.

| # | Request | Priority | Why | Notes |
|---|---|---|---|---|
| **B14** | Make `image_package` optional on `POST /order/create-order` | P1 | The backend requires a photo today. Asking every customer for a photo of a parcel is friction; many sends are envelopes | Additive: validator allows no file. Mover app should handle a missing image |
| **B15** | **Share tracking link** | **P1, highest value** | Replaces the public Track page we removed from the website. The receiver follows the delivery from a link, no login | `POST /order/:id/share-link` returns an expiring signed URL; a public page or endpoint returns only status, mover first name and vehicle, ETA, and last position. No addresses, phones or codes. Rate limited. Expires after delivery |
| **B16** | ETA in tracking and order detail | P1 | "Arriving in 8 min" needs a number | `eta_minutes` and `eta_updated_at` on order-track and package detail (derive from route and last position) |
| **B17** | Expose proof of delivery | P2 | The field exists (`proof_delivery`); users cannot see it | Add `proof_delivery_url` and `delivered_at` to the order detail and track responses |
| **B18** | User-side support tickets | P1 | "Report a problem" with an order, reason, note and photo | Vendor `SupportTicket` and `TicketMessage` exist. Add a user variant or a shared model with `user_id`; admin Support page already lists tickets |
| **B19** | Tip the mover | P2 | Optional, after delivery | Needs payment and driver-wallet credit; check Flutterwave flow before committing |
| **B20** | Scheduled orders | P2 | "Send later" when nobody accepts now | Needs a scheduler and dispatch window; larger change |
| **B21** | Notification preferences | P2 | Opt in or out by type | Small table or JSON on the user |

**Order of value:** B15 (share tracking), B1 (price check and suggested fare), B4 (one status), B2 and B3 (safe payment), B18 (report a problem), B14 (optional photo).

---

## Questions to answer before building any backend request

1. Why does the app collect a phone number and OTP before paying? Is it a payment-provider rule or an internal fraud check? (Decides whether the redesigned payment screen can drop it.)
2. Do package fares follow the admin-managed distance formula, or stay fully driver-priced?
3. What is the true refund rule for the service fee on cancel?
4. Is pickup for partner orders meant to be offered in the User app now?

---

## Rollout safety

**Safe to ship before the new app exists:** B1, B4, B5, B6, B7, B9, B10, B12, B13 (all additive).

**Safe only if old behaviour stays the default:** B2 (header ignored by the old app), B3 (status endpoint additive, confirm-logic fix needs tests), B8 (depends on the rule decision).

**Not safe alone:** any change to existing response shapes or status values. Add new fields; never rename or remove existing ones until the old app is retired.

Everything here is a request. Nothing has been built, and no app repository will be edited by us. Delivery to the app developer goes through the handoff document after the prototype is approved.

## Notes added after the prototype build

- **Chat already exists.** `POST /user/chat { order_id, message }` and `POST /driver/chat` are in the backend, and messages arrive from Firestore. The prototype needs no new endpoint. Two small requests: return an unread count on `GET /user/orders` so the Track tab badge survives an app restart, and send an FCM push when the mover writes (type `CHAT`, with `order_id`) so the toast opens the chat.
- **Mover cancelled while assigned.** The prototype shows "Your mover cancelled, finding another" and puts the order back to searching. The backend should send a push for this (type `ORDER_UPDATE`) and return the order to `READY` with `driver_id` null.
- **Business declined.** `REJECTED` already exists in the order status enum. Return `refund_amount` and `cancel_reason` on order-track so the screen can say why.

## B15 detail: public tracking page for the receiver (not built yet, kept for later)

The share screen in the app is built and its link is fake. The receiver page and the endpoints behind it are **not built**. Decision: keep this on the list and build it later.

**Flow**
1. Sender taps Share tracking. The backend creates a random, unguessable token for the order and returns the link: `POST /user/orders/:id/share` returns `{ url, expires_at }`. A second call returns the same link. `DELETE` revokes it.
2. The receiver opens the link in any browser. No app, no login.
3. The page calls a public, read-only endpoint, `GET /track/:token`, and polls every few seconds (or reads Firestore).
4. The page shows a status line, a map with the mover moving, the ETA, the mover's first name, vehicle and plate.
**Open decision:** whether to show the handover code to the receiver. The B15 table row says no codes. But when someone else receives the package, they need the code to give the mover. Safer default: leave it out and let the sender share the code.
5. It never shows prices, the sender's saved addresses, or phone numbers.
6. The link stops working after delivery or cancellation, or when the sender revokes it. A stopped link shows "This delivery is finished".

**Where it lives:** a single `/t` page in `sonic-web`, reading the token from the URL. This is not the old Track page: that one had an order-number box and no backend. The token in the link replaces the box.

**Safety:** rate-limit `GET /track/:token`, return the same 404 for unknown and expired tokens, and send `noindex` so search engines skip it.

## B23 and B24 (found in the cross-app flow audit, see FLOW-AUDIT.md)

| # | Ask | Why |
|---|---|---|
| **B23** | Let the customer cancel a paid partner order when `dispatch_status = FAILED`, with a full refund. Or auto-refund after a set wait. | Today `cancel-vendor-order` blocks `READY`, so a customer with no mover is stuck while the business retries. |
| **B24** | Text the 4 digit code to the receiver's phone when a package order is paid, or add an endpoint that shares it. | On a package sent to someone else, the receiver must give the mover the code, but only the sender sees it. |


## B25 to B28, and a correction to B18 (from the decisions review, see FLOW-AUDIT.md section 6)

| # | Ask | Priority | Why |
|---|---|---|---|
| **B25** | Lock delivery and pickup code entry after 3 wrong tries for 10 minutes. Notify the customer. Flag the order to admin as possible `delivery_fraud`. | **P0 (fraud)** | A 4 digit code has 10,000 values and the backend allows unlimited tries. |
| **B26** | Mover action "receiver not reachable", with a reason code and a wait rule (call, chat, wait 10 minutes). Customer keeps the delivery fee charged. Package return handled by support in v1. | P1 | Today the mover can only cancel with free text, so there is no policy. |
| **B27** | Let the business set `prep_time_minutes` when accepting, and return it to the customer. Check whether the dashboard already does this. | P2 | Customer ETA while cooking. |
| **B28** | Item substitution: business marks an item unavailable at acceptance, customer approves the new total or cancels for a full refund. | P3 (later) | Today the only option is to reject the whole order. |
| **B18 (corrected)** | `POST /order/refund-request` **already exists** for delivered partner orders (item level, photo, admin review over ₦5,000). B18 is now only for the rest: late, rude mover, wrong charge, package problems. | P1 | The prototype uses the refund endpoint for item problems and a generic support report for everything else. |

Also unchanged from before: **B23** (cancel when no mover is found) and **B24** (text the code to the receiver), both from the flow audit.
