# Business partner, customer and mover: one flow, three apps

This note follows one order through the three apps and lists the gaps found. It was written from the backend code (`sonic-back-end`), the vendor dashboard (`sonic-vendor-dashboard`), the mover prototype and the user prototype. Read-only: no app repo was changed.

## 1. The real flow (what the backend does)

**Partner order, delivered**
1. Customer places the order. The backend creates it with a 4 digit `verification_code` at creation. Status `PENDING`, payment `UNPAID`.
2. Customer pays (Flutterwave). Payment becomes `PAID`. Only now can the business accept (`PAYMENT_NOT_COMPLETED` otherwise).
3. Business accepts (`ACCEPTED`) or rejects (`REJECTED`, with a `RejectionReason`: out_of_stock, too_busy, closed, other, timeout). A rejection refunds the customer through Flutterwave and sends push type `ORDER_REJECTED`.
4. Business marks `PREPARING`, then `READY`. On `READY` the backend dispatches movers (`dispatch_status` IDLE → SEARCHING → ASSIGNED or FAILED).
5. Dispatch widens its search 1 km per attempt, up to 10 attempts. After that `dispatch_status` is `FAILED`. The business can press retry.
6. A mover accepts. The order stays `READY` with `driver_id` set and `dispatch_status` ASSIGNED.
7. The mover marks pickup (`PICKUP`). **The business must confirm the handover** (`vendor_confirmed_pickup_at`) before the mover can set `IN_TRANSIT`.
8. The mover reaches the customer and **types the customer's 4 digit code**. Wrong code is refused. Right code sets `DELIVERED`.
9. If the mover never shows up, the business can report a **no-show**. The mover is unassigned, the order goes back to `READY`, and a new dispatch starts.

**Partner order, pickup:** `READY` then `CONFIRMED` (no mover). The business completes it by typing the customer's code (`complete-pickup`).

**Safety nets in the backend:** a `PENDING` paid order with no answer in **10 minutes** is auto-rejected (`timeout`) and refunded. An `ACCEPTED` or `PREPARING` order older than **60 minutes** is auto-rejected the same way.

**Package order:** customer posts the order, movers bid, customer picks one (`DRIVER_SELECTED`), customer pays, mover collects, mover delivers with the code.

## 2. What the three apps show at each step

| Step | Business dashboard | Customer (prototype) | Mover (prototype) |
|---|---|---|---|
| Paid, waiting | New order card, accept or reject with a reason | "Waiting for the business". Now also says the 10 minute refund rule | Nothing yet |
| Accepted, preparing | Mark preparing, mark ready | "Order accepted", "Preparing your order" | Nothing yet |
| Ready, searching | Dispatch tracker, retry | "Finding a mover". Now longer wording after several attempts | Incoming request |
| Mover assigned | Sees the mover | **New:** "Tunde is heading to the business" (before, the customer jumped from "finding" to "collecting") | Trip: go to pickup |
| Mover at the business | Confirm pickup button | **New:** "Tunde is at the business, waiting for it to be handed over" | "Waiting for vendor to confirm" |
| Handed over | Confirmed | **New:** push "Order handed to your mover", then "has your order" | Slide to start delivery |
| On the way | Sees status | Map, ETA, chat, code | Map, chat |
| Delivered | Done | Rate card, receipt, proof | Types the customer's code |

## 3. Scenarios walked through, and what was missing

Each scenario was run in the user prototype with fast timers. "Fixed" means the user prototype now handles it.

| # | Scenario | Result | Status |
|---|---|---|---|
| 1 | Happy path, delivery | Customer sees waiting, accepted, preparing, ready, mover heading to business, mover at business, collected, on the way, delivered | Fixed. Two steps were missing before (mover assigned, waiting for handover) |
| 2 | Business rejects: out of stock, too busy, closed | Customer needs the reason and the refund | Fixed. Reason text per `RejectionReason`, refund line (on its way, then refunded) |
| 3 | Business never answers | Auto-reject after 10 minutes with refund | Fixed. Demo button, "did not answer in time", and the rule is stated while waiting |
| 4 | Mover cancels after accepting | Order goes back to searching | Fixed (earlier). Customer sees "Your mover cancelled" |
| 5 | Mover no-show, reported by the business | Order reset to ready, new dispatch | Fixed. Own message and demo button |
| 6 | No mover found (dispatch FAILED) | Customer sees nothing useful, cannot cancel | Fixed in the prototype: "No mover yet" state, cancel for a full refund allowed. **Needs backend change B23** |
| 7 | Pickup order | Customer shows a code at the counter, business types it | Prototype fine. Added "Directions to the business" |
| 8 | Package, nobody bids | Customer waits with no guidance | Fixed. After 20 seconds: "No offers yet. Raising your offer usually helps" |
| 9 | Package sent to someone else | The receiver must give the mover the code, but only the sender has it | Prototype: "Send the code to Name". **Needs backend change B24** |
| 10 | Payment declined, then retried | Order is kept, customer retries | Already fine |
| 11 | Offline or failed request | Banner, retry | Already fine |
| 12 | Customer cancels while the business prepares | Backend blocks it | Prototype shows why and offers "Report a problem" |

## 4. Gaps that need a decision or backend work

- **B23: customer cannot cancel when no mover is found.** The backend blocks cancel once an order is `READY`. If dispatch has `FAILED`, the customer is stuck with a paid order. Ask: allow cancel with a full refund when `dispatch_status = FAILED`, or auto-refund after a set time.
- **B24: the receiver's code.** On a package sent to another person, the receiver must give the mover the code. Ask: text the code to the receiver's phone when the order is paid, or let the sender share it from the app.
- **Mover unreachable receiver.** No flow exists if the receiver does not answer at drop-off. Decide: wait how long, return to sender, extra fee? Today the mover can only cancel with a reason.
- **Wrong code three times.** The backend refuses a wrong code but does not lock or alert. Decide whether support gets a flag.
- **Customer sees the business's status names.** The backend uses PENDING, ACCEPTED and so on. The user prototype turns them into one set of plain sentences (B4). The real app needs the same, from the server.
- **Business cannot see the customer chat.** Only customer and mover chat. That is fine, but the business has no way to message about a missing item other than calling. Consider a short "contact the customer" action.
- **Substitutions.** A restaurant that is out of one item can only reject the whole order today. Consider "business suggests a replacement, customer approves".
- **Partial refund.** *Correction: the backend already has it* (`POST /order/refund-request`, see section 6). The current user app does not call it, and the prototype's Report a problem screen should.
- **Prep time and the 60 minute rule.** The customer sees "about 20 min". A busy kitchen at 45 minutes still looks normal. Consider showing the business's own estimate when it accepts.

## 5. What was not tested

The real mover app, the real vendor dashboard, real push messages, real payments and real maps. This audit uses the backend code and the two prototypes only.

## 6. Decisions: what the backend already gives, and the recommendation

| Decision | Backend today | Recommendation |
|---|---|---|
| Receiver does not answer at drop-off | Nothing. The mover can only cancel with a free-text reason (`DRIVER_CANCELLED`). `refund-request` has `not_delivered` but only after the fact | Add a mover action "Receiver not reachable". Rule: mover calls and chats, waits 10 minutes, then taps it. Customer is told and keeps the delivery fee charged. Package goes back to the sender (support arranges it in v1, no new status). Food is not refunded for items. |
| Wrong code entered repeatedly | Wrong code is refused (`INVALID_VERIFICATION_CODE`). No attempt limit | Lock after 3 wrong tries for 10 minutes. Tell the customer ("Someone entered the wrong code"). Flag the order for admin as possible `delivery_fraud`. A 4 digit code has 10,000 values, so unlimited tries is a real hole. |
| Business wants to replace an item | Nothing. Reject (whole order) only | Not in v1. Keep reject with `out_of_stock`. Later: business marks an item unavailable when accepting, customer gets a prompt to continue with the new total or cancel for a full refund. |
| Refund one missing item | **Exists.** `POST /order/refund-request`: after delivery, pick items, reason (wrong_item, missing_item, spoiled_or_cold, allergic_reaction, safety_issue, not_delivered, delivery_fraud, other), photo. Only the items subtotal is refundable. Above ₦5,000, or from a user with a 10% refund rate, goes to admin review | Use it. The prototype's Report a problem should become: for a delivered partner order, choose items, reason and photo, then call this. Keep the generic report (B18) for other issues. |
| Business contacts the customer | Nothing for the business to message a customer | Skip in v1. Missing items are handled by reject or refund. Call button on the order already covers the rest. |
| Prep time estimate | `prep_time_minutes` is stored on the order and returned to the vendor dashboard. I did not find where the vendor sets it per order | Show the order's own `prep_time_minutes` to the customer after acceptance. Check whether the dashboard lets the business set it when accepting. If not, add it. |
| No mover found (B23) | Customer cannot cancel a `READY` order | Allow cancel with full refund when `dispatch_status = FAILED`. Also auto-refund 20 minutes after `FAILED` if nobody retries. |
| Receiver's code on a package (B24) | Code is on the order. Only the sender's app shows it | Text the code to `receiver_phone` when the package order is paid. The sender can resend it. |
