# Sonic User App: Product Document

Written for: the product owner, the app developer and the backend developer.

**Status:** v1 draft, written before the prototype. It will be updated after the prototype is approved, as the Mover product document was.

---

## 1. Summary

The Sonic User app is how customers of Sonic Mega Logistics send packages and order from business partners (restaurants, grocers, pharmacies and others) and have them delivered. It works today, but it asks too much, shows the price late, splits one idea across several screens and tracks two kinds of order in two different ways.

The redesign keeps every capability and changes the structure and the look: fewer steps, earlier prices, one place to follow an order, one vocabulary, and the Sonic brand language already used on the website, the vendor dashboard and the Mover app.

## 2. Problem

- **Customers cannot see the price early.** The price breakdown arrives near the end of a seven-screen package flow.
- **Customers repeat themselves.** Sender and receiver details are entered, then shown again on a summary screen.
- **Customers guess a fare.** For packages the customer proposes a price with no guidance. A low offer gets no answers.
- **Payment asks for more than it should.** A verification phone number and an OTP are requested even though the account is verified.
- **Two ideas, one tile grid.** Packages and business-partner ordering share a 12-tile grid, and all partner types are routed as "food".
- **Orders are hard to follow.** Order and History are separate tabs; package and partner orders track on different screens with different words.
- **Sign-up ends badly.** After verification, the customer sees "Signup Successful" and must log in again.
- **Trust moments are thin.** Handover codes, cancellation fees and refunds are explained in a few small strings.

(Evidence and file references: `AUDIT.md`.)

## 3. Goals and non-goals

### 3.1 Goals

1. A customer can send a package with five short steps and knows the price range after the second.
2. A customer can order from a business partner and choose delivery or pickup in the same checkout.
3. One screen shows what is happening to any order, in plain words, with working call and chat and a clear handover code.
4. Payment is one review screen, with the voucher applied automatically and no extra verification step beyond the payment provider's.
5. Cancelling shows its cost before the confirm button.
6. The app looks and feels like the rest of Sonic (same type, colour, shapes, motion) in light and dark.
7. The developer can rebuild it in Flutter from the prototype and the handoff document without guessing.

### 3.2 Non-goals for version 1

- New business rules (fees, cancellation percentages, voucher value, insurance rule).
- Scheduling deliveries for later.
- A wallet or stored balance for customers.
- Multiple stops or multi-package orders.
- Changing the Mover app or the vendor dashboard.
- Any change to the mobile app repositories by us. The developer builds from the handoff.

## 4. Users

| User | Needs |
|---|---|
| **Sender** (individual) | Send a parcel quickly, know the price, know who has it, hand it over safely |
| **Shopper** | Find an open partner, build a cart, pay, receive or collect the order |
| **Returning customer** | Reorder, reuse addresses and receivers, follow an active order without hunting |
| **New customer** | Understand the app in seconds, claim the welcome voucher, get to the first order |
| **Receiver** (not an app user) | Gets a call, gives a code. Not a screen audience, but their phone number must be correct |

## 5. Scope

### 5.1 In scope (everything the current app does, redesigned)

Onboarding and welcome, sign-up (email or phone, social), OTP, sign-in, password reset by link, home, package sending with bidding, finding and choosing a messenger, raising the fare, business-partner browsing and menus, cart, checkout (delivery and pickup), payment (card, bank transfer, voucher), order tracking for both order types, handover codes, call, chat, cancel, rate, order list (active and past, reorder), notifications, vouchers, referral, saved addresses, saved cards, profile edit, change email, change password, help, log out, delete account.

### 5.2 Out of scope

Anything in section 3.2.

## 6. Design principles

See `PLAN.md` section 3 (13 principles). The ones that matter most for customers: price before commitment, prefill everything known, waiting is a state not a dead end, safe by default.

## 7. Information architecture

Home, Orders (Active and Past), Offers, Account, with a persistent Send action on Home. See `PLAN.md` section 4.

## 8. Feature requirements

### 8.1 Sending a package

- Pickup defaults to current location; drop-off by search, saved address or recent place.
- Estimated price range shown as soon as both places are set.
- Category and size picked from visible options; optional note and photo; insurance toggle states its rule.
- Receiver from contacts or recent receivers; sender prefilled from the account.
- Suggested fare with a stepper; full price breakdown before searching.
- Search screen shows progress, offers as cards, always allows raising the fare or cancelling.
- Messenger offers show name, rating, vehicle, price and distance.

### 8.2 Ordering from a business partner

- Partners listed per category with honest titles and filters; closed partners show opening time.
- Menu with sections, search, item options and a cart bar.
- Checkout has a Delivery or Pickup toggle; fee, distance limit and minimum order shown from the server.
- Pickup orders show a pickup code after payment.

### 8.3 Paying

- One review-and-pay screen: route or items, price rows, total.
- Welcome voucher applied automatically, with its name and amount; code entry is secondary.
- Saved card, new card or bank transfer; last used is the default.
- Result screen is clear about whether money moved; retries are safe.

### 8.4 Tracking and handover

- One Order screen for every order: status sentence, map, handover code card, timeline, people (call and chat), details, help and cancel.
- The same screen opens from Home, Orders and every push notification.

### 8.5 After the order

- Rate the messenger after delivery and from Past orders.
- Reorder from a past order (re-enters Where and What, or the cart).
- Receipt view.

### 8.6 Account

- Profile, security (email and password), addresses, cards, notification settings, help, log out, delete account with a plain explanation.
- Vouchers and referral under Offers.

## 9. Business rules (confirmed against the backend docs; re-verify before build)

| Rule | Source |
|---|---|
| Delivery fee for partner orders = base + per-km after the first 2 km; maximum delivery radius; service fee; minimum order. All server-side and now **admin-editable** | `pricing.service.ts` (this project), `VENDOR_DELIVERY_USER_APP.md` |
| Package price = driver's `delivery_fee` + `service_fee` (before voucher) | `PACKAGE_DELIVERY_USER_APP.md` |
| Welcome voucher is assigned when an admin verifies the account; a package voucher is capped at the delivery fee so the service fee stays | `VOUCHER_FRONTEND_GUIDE.md`, `PACKAGE_DELIVERY_USER_APP.md` |
| Cancellation fee 30% after 5 minutes of driver acceptance (as shown in the current app) | `cancel_deliver_screen.dart` |
| Insurance refund rule 60% after 3 weeks of confirmed delivery (as shown in the current app) | `package_details_form.dart` |
| Package flow: pending, driver selected, payment, ready or assigned, pickup, in transit, delivered | `PACKAGE_DELIVERY_USER_APP.md` |
| Partner flow: pending, accepted, preparing, ready, then pickup confirmation or driver delivery | `VENDOR_DELIVERY_USER_APP.md` |
| Handover: a 4-digit code given by the customer completes pickup orders and final delivery | both docs |

## 10. Content and tone

- Warm, short, active voice. Sentence case. Verbs on buttons.
- Money as `₦12,500`. Times relative within a day.
- Errors say what happened and what to do. Never raw server text.
- **Sonic Mega Logistics** in formal places, **Sonic Mega** short, never one word.
- One term for the delivery person (open question Q1 in the plan).

## 11. Visual design (summary)

Sonic red grounds, Archivo italic headlines with a Fraunces accent word, Inter text, pill buttons, 32 px cards and sheets, starburst and scalloped seal shapes, floating-label fields, confetti on success, light, dark and system themes. Details in `PLAN.md` section 11.

## 12. Non-functional requirements

- **Accessibility:** contrast AA, labels on every input, visible focus, `aria-live` for toasts and errors, reduced-motion respected, text scales.
- **Performance:** prototype has no framework or build step; transitions under 250 ms; skeletons instead of spinners.
- **Resilience:** every screen has a loading, empty, error and offline state; no duplicate orders on retry.
- **Privacy:** no personal data in logs or URLs; location asked with a clear explanation when first needed.
- **Compliance:** location disclosure before the OS prompt, account deletion available in-app, terms and privacy links on sign-up.

## 13. Success measures (proposed, no baseline yet)

To be baselined with the current app before comparing.

| Measure | Why |
|---|---|
| Share of started package flows that reach payment | Shows whether five steps and early price help |
| Share of searches that receive at least one offer | Shows whether suggested fares work |
| Time from opening the app to a paid order, for each order type | Direct measure of friction |
| Payment success rate and duplicate-order count | Safe retry and a simpler payment screen |
| Share of orders opened from push notifications | Deep links working |
| Support contacts about "where is my order" or "how do I cancel" | Tracking and cancel clarity |
| New-user completion from install to first order | Sign-up without forced re-login |

## 14. Dependencies and status

| Item | Status |
|---|---|
| Brand language and tokens | Done (Mover prototype, website, vendor dashboard) |
| Plan and audit | Written (this folder) |
| Owner answers to open questions | **Waiting** |
| Backend requests | Drafted in `BACKEND-REQUESTS.md`, not started |
| Prototype | Not started |
| Developer handoff | After the prototype is approved |
