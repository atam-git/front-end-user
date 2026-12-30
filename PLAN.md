# Sonic User App: UI/UX Redesign Plan

**Status:** plan v1, written before any build work. Awaiting product-owner review.
**Scope:** a from-scratch HTML, CSS and JavaScript prototype of the entire Sonic **User** (customer) app. No backend. Every flow of the Flutter app in `sonic-user-app` is replicated, redesigned and backed by realistic mock data shaped like the real API.
**Audience:** the product owner and the mobile developer who will later rebuild the approved design in Flutter.

This plan follows the method of the Mover redesign (`../sonic-mover-redesign/PLAN.md`). Read `MOVER-LESSONS.md` for what that project was for and what we reuse. Evidence for every claim about the current app is in `AUDIT.md`.

---

## 0. How to read this document

1. Section 1 states the aim of the redesign.
2. Section 2 summarises what is wrong today and what we keep.
3. Section 3 sets the design principles every screen is checked against.
4. Section 4 is the new information architecture.
5. Sections 5 to 8 redesign the four big journeys: send a package, order from a business partner, pay, and track.
6. Section 9 lists every screen, old to new.
7. Section 10 is the cut list: what we stop asking for.
8. Sections 11 to 15 cover design system, prototype architecture, demo panel, build phases and acceptance.
9. Section 16 lists open questions the owner must answer before building.

---

## 1. Aim

The Mover redesign did not repaint an app. It removed things that made people struggle, rethought the structure, used backend capabilities the app ignored, and ended in a prototype the developer can follow. The User app gets the same treatment, for the same reasons:

- **Remove restrictions.** Stop asking the customer for what the system already knows, and stop making them wait without knowing why.
- **Reimagine, not restyle.** Change the structure where the structure is the problem (two tabs for one idea, four screens before a price, two different tracking screens).
- **Improve UI and UX together.** Adopt the Sonic brand language already proven on the website, the vendor dashboard and the Mover: red grounds, Archivo italic headlines with a Fraunces accent word, pill buttons, big rounded cards, floating-label fields.
- **Stay honest.** Money is shown before it is charged. Statuses mean one thing. Wording is plain.
- **Leave nothing out.** Every capability of the current app survives, redesigned. Nothing disappears silently.

**Not in scope:** changing the app repo, changing live backend behaviour without a request in `BACKEND-REQUESTS.md`, changing business rules (fees, cancellation percentages, voucher value).

---

## 2. Today in brief (details in `AUDIT.md`)

**Keep:** brand red, package bidding with raise-fare and choose, one-field sign-in with social options, auto-applied welcome voucher, cancellation with reasons and a stated fee, handover codes on the tracking screen, saved addresses and cards, referral, insurance.

**Fix (the ten that matter most):**

1. Order and History are two tabs for one idea.
2. Package delivery and business-partner ordering are mixed as 12 equal tiles; every vendor type is routed through "food".
3. Four screens stand between the customer and a price; sender and receiver details are entered twice.
4. The customer must invent a fare with no guidance.
5. Payment adds a phone-number step and an OTP on top of an already verified account.
6. Voucher has two mental models (automatic and typed).
7. Delivery fee needs a "Get Delivery Fee" tap, then another tap.
8. Package orders and business-partner orders track on two different screens with different words.
9. Backend status names leak into the UI.
10. Sign-up ends with "Signup Successful" and a forced second login.

---

## 3. Design principles (every screen is checked against these)

Carried from the Mover plan, with User-app additions marked **new**.

1. **One next action.** Each screen has one obvious primary button.
2. **Say why.** Anything locked, disabled or blocked states the reason and offers the fix.
3. **One source of truth per idea.** "What is happening to my order" lives in one component (the Order Card), and one place to act (the Order screen).
4. **Show the real states.** Loading (skeleton), empty, error with retry, offline, success. No spinner-only screens.
5. **Never lose work.** Forms keep a draft; leaving with changes asks first.
6. **Thumb-first.** Primary actions in the bottom thumb zone, 48 px targets, sheets instead of dialogs.
7. **Honest wording.** Statuses are in plain words. Server messages are rewritten, not shown raw.
8. **Same words everywhere.** One term for the person who delivers (see open question Q1). "Business partner" for shops. "Order" for everything the customer has placed.
9. **Price before commitment. (new)** The customer sees an estimated price as soon as both places are known, and the final total before paying. No surprises at the last screen.
10. **Prefill everything known. (new)** Name, phone, saved addresses, last used receiver, current location.
11. **Waiting is a state, not a dead end. (new)** Any wait (finding a messenger, vendor preparing, payment confirming) shows what is happening, roughly how long, and what the customer can do meanwhile.
12. **Safe by default. (new)** Retries never create duplicate orders; cancellation shows its cost before the confirm button, not after.
13. **Accessible and fast.** Contrast AA, labels on every input, reduced-motion respected, no framework in the prototype, transitions under 250 ms.

---

## 4. Information architecture

### 4.1 Navigation

Today: Home, Order, History, Profile. Proposed: **four tabs and one persistent action**.

| Tab | Contents | Replaces |
|---|---|---|
| **Home** | Greeting, **Send a package** (primary card), **Order from a business partner** (categories), active-order card, voucher, recent places | Home, the 12-tile grid |
| **Orders** | One list with a segmented control: **Active** and **Past**. Both order types in one list. Reorder from past orders | Order tab and History tab |
| **Offers** | Welcome voucher, referral (₦1000), vouchers list | Voucher screen and Referral screen (both buried today) |
| **Account** | Profile, saved addresses, payment methods, notifications settings, help, privacy, log out, delete account | Profile |

Notifications get a bell on Home and Account with an unread badge. A floating **Send** action appears on Home only. Everything else (checkout, tracking, chat, call, cancel, add address, add card) is a full-screen page above the tab bar.

Open question Q2 asks whether to keep a fourth tab at all, or fold Offers into Account (three tabs).

### 4.2 Route map (hash routes in the prototype)

```
#/welcome  #/signup  #/otp  #/details  #/login  #/forgot  #/reset
#/home
#/send/where  #/send/what  #/send/who  #/send/price  #/send/finding  #/send/pick
#/partners  #/partners/:category  #/partner/:id  #/cart  #/checkout
#/pay  #/pay/result
#/orders  #/order/:id  #/order/:id/chat  #/order/:id/call  #/order/:id/cancel  #/order/:id/rate
#/offers  #/offers/referral
#/account  #/account/profile  #/account/addresses  #/account/cards  #/account/security  #/account/help
#/notifications
```

### 4.3 Recommended additions (screens the current app does not have)

These add the most to the customer experience. Each says what it needs from the backend. The prototype builds all of them; those marked **needs backend** are simulated and listed in `BACKEND-REQUESTS.md` section "Recommended additions". The owner decides which to build for real, and when.

| # | New screen or feature | What the customer gets | Backend |
|---|---|---|---|
| N1 | **Share tracking with the receiver** | One tap sends the receiver a link (SMS or WhatsApp) to a live, read-only tracking page with the mover's position and the handover code reminder. This **replaces the public Track page we removed from the website**: tracking lives in the app, and the receiver follows it by link | **Needs backend** (B15: signed, expiring public tracking link, no login, limited fields) |
| N2 | **Live tracking map** inside the Order screen | Moving mover marker, route, ETA, "arriving" state, for both order types | Uses Firestore position and `GET /order/get-route/:id` (exists). ETA field needs B16 |
| N3 | **Proof of delivery** card | Photo the mover took at drop-off, time, who received | `Order.proof_delivery` exists; exposing it in the order detail response is B17 |
| N4 | **Rate both** | After delivery, rate the mover and the business partner in one sheet, with quick tags | `Review` has `driver_rating`, `driver_comment`, `vendor_rating`, `vendor_comment` (exists) |
| N5 | **Favourites** list | Hearted business partners in one place, quick reorder | `FavoriteVendor` and its endpoints exist |
| N6 | **Reorder** | One tap from a past order: same partner and items (re-priced), or same package route | Client-side with existing data. Re-pricing helper is B11 |
| N7 | **Receipt** | Itemised receipt with fee breakdown, voucher and payment method, shareable | B12 |
| N8 | **Report a problem** on an order | Pick a reason (late, wrong item, damaged, mover issue, payment), add a note and photo, see the ticket status | **Needs backend** (B18: user-side support tickets; vendor tickets exist) |
| N9 | **Refund status** | Shows refund requested, in progress, refunded, and the amount | `refund-request`, `payment/refund`, `REFUND_PENDING`, `REFUNDED`, `refund_amount` exist; a read endpoint is B8 |
| N10 | **Address book** | Saved places and saved receivers in one screen, with labels Home, Work, Other | `SenderAddress` and `ReceiverAddress` exist |
| N11 | **Price check** on Home | "How much to send?" calculator: two places, size, see a price range before committing | B1 |
| N12 | **Tip the mover** | Optional tip after delivery | **Needs backend** (B19) |
| N13 | **Schedule for later** | Choose a pickup time, for when nobody accepts now or the customer plans ahead | **Needs backend** (B20). Not in v1 unless the owner decides otherwise |
| N14 | **Notification settings** | Choose what pushes to receive | Needs a small settings endpoint (B21), lower priority |
| N15 | **Order timeline with times** | Every step with its time and label, from the existing `timeline[]` | Exists for partner orders; packages need B4 |

---

## 5. Journey 1: Send a package

**Today:** Send (where) > Package details > Summary > Finding messenger > Checkout > Phone OTP > Result > Deliver. Seven screens plus sub-states, and the price shows up at step five.

**New:** one guided flow with a progress bar, five steps, price known early.

| Step | Screen | What the customer does | Notes |
|---|---|---|---|
| 1 | **Where** | Pickup (defaults to current location) and drop-off. Saved addresses and recent places as chips. Map is secondary | Landmark is a single optional line under each address. Distance and **estimated price range** appear as soon as both are set (needs the estimate API, see backend request B1) |
| 2 | **What** | Pick a category (from the API), pick a **size** with three large cards (the three seeded `package_sizes`: "Fits in a Box", "Fits in a Laptop Bag", "Fits in a Car", with an illustration each), a short description, a **photo** (the backend requires `image_package` today; see backend request B14), insurance toggle with its real rule in one line | The size list is visible, not a carousel |
| 3 | **Who** | Receiver name and phone (pick from contacts or from last receivers). Sender is prefilled from the account and editable in one tap | Never ask the same thing twice |
| 4 | **Price** | A suggested fare based on distance, with a slider or stepper around it and a one-line explanation ("Most messengers accept this"). Full breakdown: delivery, service fee, voucher, total | Voucher applies automatically with its name, no code field unless the customer taps "Have a code?" |
| 5 | **Finding** | One screen for waiting: animated search, number of messengers reached, how long it usually takes, **Raise fare** and **Cancel** always visible. Offers arrive as cards (name, rating, vehicle, price, time away) | Customer picks one. Declined or missed offers fade out with the reason |

After picking: **Pay** (section 7), then **Track** (section 8).

**Edge states to design:** no messengers nearby, nobody accepts (suggest raising the fare, widening, or scheduling later), messenger withdraws before pay, location permission denied, outside service area, network lost mid-search.

---

## 6. Journey 2: Order from a business partner

**Today:** 12 tiles > vendor list titled "Food Vendors Near You" > menu > cart > checkout (type, address, "Get Delivery Fee", tap again) > payment > track.

**New:**

| Step | Screen | Notes |
|---|---|---|
| 1 | **Partners** (category chosen from Home) | Honest title per category ("Pharmacies near you"). Filters: Open now, Top rated, Fastest, Price. Search. Closed partners are shown but marked with when they open |
| 2 | **Partner** | Header with rating and hours. Menu in sections with a sticky category bar and search. Item sheet with options and quantity. **Cart bar** at the bottom |
| 3 | **Cart** | Editable quantities, subtotal, a visible minimum-order message from the backend |
| 4 | **Checkout** | **Delivery or Pickup** segmented control at the top. Delivery: address from saved or search, landmark, receiver. **Fee appears automatically** after the address is chosen. Pickup: no fee, with the partner's address and a note that a pickup code will be given after payment. Total always visible |
| 5 | **Pay** | Same payment screen as packages |
| 6 | **Track** | Same order screen as packages |

**Rules shown to the customer** (from the backend and the new admin pricing page): delivery fee formula result, maximum delivery distance (refused with a clear message and the option to switch to pickup), service fee, minimum order.

---

## 7. Journey 3: Pay

**Today:** Checkout with a price block, voucher input, method choice, phone number for verification, OTP, then a result page.

**New:** one **Review and pay** sheet or page used by both journeys.

- **Summary first:** from, to (or partner and items), then the price rows, then the **Total** in large type.
- **Voucher:** applied automatically with its name and amount. "Remove" link. "Have a code?" opens a field.
- **Method:** saved cards first, then new card, then bank transfer. The default is the last method used.
- **No separate phone OTP.** The account is already verified. Card authentication (3-D Secure or the provider's own challenge) stays because the provider requires it. See open question Q5 about why the phone step exists.
- **Result:** success poster card (confetti, short and happy), then straight into Track. Failure explains what happened, whether money moved, and offers Retry or Change method.
- **Safe retry:** an idempotency key is sent so double taps never create two orders (backend request B2).

---

## 8. Journey 4: Track and handover

**Today:** two screens (`/home/deliver` for packages, `/home/order/track` for business-partner orders) with different layouts, status names and cancel dialogs.

**New:** one **Order screen** for every order type, reached from Home's active-order card, the Orders tab and every push notification.

Layout (top to bottom):

1. **Status poster** with one plain sentence: "Chidi is on the way to pick up", "The partner is preparing your order", "Your package is on its way".
2. **Map** (for delivery orders) with messenger position and route. Fixed height, collapsible.
3. **Handover card** (only when it matters): the 4-digit code with a one-line reason. "Give this code to the messenger when your package arrives." For pickup orders: "Show this code at the counter." Large, copyable, readable in bright light.
4. **Timeline** in customer words (Placed, Accepted, Preparing, Ready, On the way, Delivered). Package and business-partner orders use one vocabulary.
5. **People:** messenger and partner cards with call and chat buttons that work.
6. **Order details and price** (collapsed by default).
7. **Help and Cancel** at the bottom, with the cancel cost shown **before** the confirm button ("Free until a messenger accepts. After 5 minutes, 30% fee").

**Status words** (see Q1 for the final term): Finding a messenger, Waiting for the partner, Preparing, Ready for pickup, On the way, Delivered, Cancelled. Backend values map to these in one table in the handoff.

**Past orders** open the same screen in read-only mode, with **Reorder**, **Rate** and **Receipt**.

---

## 9. Screen inventory: old to new

| Current screen | New screen | What changes |
|---|---|---|
| Intro, splash, onboarding (3 slides) | Welcome | Short splash, one welcome screen with two buttons. Onboarding slides become optional and skippable (kept as three cards on Welcome for first launch only) |
| Sign up (email or phone) | Sign up | One field that accepts email or phone, social buttons, terms line. No tab switch |
| Verify OTP | Verify | Six boxes, resend timer, spam hint only for email |
| Provide details | Details | Name and password on one screen with live rules |
| Signup success then forced login | (removed) | Continue straight into Home, already signed in |
| Login | Login | Same single field. Wording fixed |
| Forgot password, link, reset | Forgot, Reset | Same flow, clearer states including "link expired" |
| Home grid, app bar | Home | Two clear entry cards, active-order card, voucher, categories as a short list |
| Send, package details, summary | Send flow steps 1 to 4 | Merged and reordered, see section 5 |
| Find messenger map screens | Finding (step 5) | One waiting screen and offer cards |
| Pay with, phone OTP, success, cancel | Review and pay, Result | See section 7 |
| Food home, vendor, checkout, payment | Partners, Partner, Cart, Checkout | See section 6 |
| Deliver, track order | Order screen | One screen for all orders |
| Deliver chat, call | Chat, Call | Same capabilities, one entry from the Order screen |
| Cancel deliver, cancel order dialogs | Cancel sheet | One sheet with the cost stated first |
| Rate driver | Rate | Sheet after delivery, plus from Past orders |
| Order tab, History tab | Orders | Segmented Active and Past, both types |
| Notifications | Notifications | Typed rows with deep links. Mark all read |
| Voucher, referral | Offers | One tab |
| Profile, edit identity, change email, change password | Account sections | Grouped: Profile, Security |
| Delivery address list and form | Addresses | List with add and edit in one form |
| Payment list and add card | Cards | List with add card |
| Help and FAQs (external page) | Help | In-app help with contact options; FAQ content from the backend (see B7) |
| Delete account | Delete account | Explains what is deleted and what is kept, then confirms |

---

## 10. Cut list: what we stop asking for or showing

Rule: ask for nothing the account, the backend or the device already knows.

| # | Cut | Why it is safe |
|---|---|---|
| 1 | Re-typing sender name and phone on every package | They are on the account. Editable in one tap |
| 2 | Duplicate summary screen after package details | Merged into the Price step |
| 3 | Typing a fare with no guidance | Suggested fare with a stepper (needs B1) |
| 4 | Phone verification and OTP before paying | Account already verified (confirm in Q5) |
| 5 | Manual voucher code as the main path | Voucher applies automatically; code entry is secondary |
| 6 | "Get Delivery Fee" then tap again | Fee loads after the address is chosen (B1 or existing estimate endpoint) |
| 7 | Second login after sign-up | Continue signed in |
| 8 | Two cancel dialogs with different wording | One cancel sheet |
| 9 | Separate Order and History tabs | One Orders tab |
| 10 | "Coming soon" dead tiles | Only available categories are shown (needs B5) |
| 11 | Raw backend statuses in labels | One customer vocabulary |
| 12 | External help page | In-app help |

Kept on purpose: terms checkbox and links (legal), card authentication challenge (payment provider), insurance (with a plain rule), delivery landmark (drivers need it), receiver name and phone (needed to hand over), handover code.

---

## 11. Design system

Reuse the Mover tokens so the three Sonic apps feel like one family. Only differences are noted.

- **Type:** Archivo italic 900 (stretched) for headlines, Fraunces italic 600 for the accent word, Inter for text. Scale 12, 14, 16, 18, 22, 30, 44. Tabular numbers for money.
- **Colour:** Sonic red `#ED1B24`, deep red `#A9131A`, dark red `#5E0A0E`. Success `#12B76A`, warning `#F5A524`. Ink `#17110F`, muted `#6E625E`, line `#EDE5E2`, field `#F7F3F1`, card `#FFFFFF`, blush `#FFF0EE`. Light, dark and system themes (the current app is light only).
- **Moods (header grounds):** **red** (welcome, home, send), **deep** (in progress, finding), **ink** (payment, secure moments), **cream** (needs attention). A customer-facing difference from the Mover: more cream and white surfaces for browsing partners and menus, so food and goods photos lead.
- **Shape:** 32 px cards and sheets, 18 px fields, fully round buttons, starburst and scalloped seal as signature shapes.
- **Motion:** spring pops, 450 ms height morph between steps, confetti on payment success and delivery, ripple on buttons. Reduced-motion removes all of it.
- **Map:** soft grey land, white roads, route in Sonic red.
- **Components:** buttons, floating-label fields with a tick, select sheet with search, OTP, stepper, segmented control, chips, status chips, list row, cards (order, partner, offer, voucher), sheets, toast, skeleton, progress, rating stars, handover code card, price breakdown, map with route.
- **Copy rules:** sentence case; verbs on buttons ("Send code", "Pay ₦4,650"); money as `₦12,500`; errors say what happened and what to do; "business partner" and "order" used consistently; brand name **Sonic Mega Logistics** in formal places, **Sonic Mega** as the short name.

---

## 12. Prototype architecture

Same stack and structure as the Mover prototype, copied and adapted rather than rewritten.

```
sonic-user-redesign/
├─ PLAN.md  AUDIT.md  PRODUCT-DOC.md  BACKEND-REQUESTS.md  MOVER-LESSONS.md  README.md
├─ index.html            shell: phone frame, app root, demo panel
├─ css/  tokens.css  base.css  components.css  screens.css
├─ js/
│  ├─ main.js  router.js  store.js  api.js  mock-data.js
│  ├─ ui.js  icons.js  map.js  format.js  theme.js  pull-refresh.js  confetti.js
│  └─ screens/
│     ├─ welcome.js  auth.js  home.js
│     ├─ send-where.js  send-what.js  send-who.js  send-price.js  finding.js
│     ├─ partners.js  partner.js  cart.js  checkout.js
│     ├─ pay.js  order.js  chat.js  call.js  cancel.js  rate.js
│     ├─ orders.js  offers.js  account.js  addresses.js  cards.js
│     └─ notifications.js  help.js
└─ assets/  fonts  img
```

- **Routing:** hash routes from section 4.2 with a navigation stack (slide left, slide right).
- **State:** one store; screens render from state; all changes go through `api.js` so latency, errors and offline behave realistically. Draft of the current send or checkout is persisted.
- **Persistence:** session, drafts, scenario and last route are stored so a refresh resumes.
- **Responsive:** inside a 390 by 844 phone frame with the demo panel on desktop; full screen on a phone.
- **Deploy:** static site on Vercel (same as the Mover).

---

## 13. Mock data and the demo panel

The mock API returns payloads shaped like the real backend: `user`, `package categories`, `vendors` (with `business_type`), `menu`, order documents with `order_status`, `dispatch_status`, `verification_code`, price fields (`delivery_fee`, `service_fee`, `price_fees`), vouchers, notifications, addresses, cards.

| Control | Options |
|---|---|
| Account | New user (welcome voucher), returning user, user with no addresses, unverified email |
| Order | None, searching for messenger, offers received, no offers, paid and waiting, partner preparing, ready for pickup, on the way, delivered, cancelled by driver, cancelled by customer |
| Business partners | Many, few, none nearby, partner closed, item out of stock, outside delivery radius |
| Payment | Card success, card failure, bank transfer pending, voucher full cover, confirmation mismatch |
| Network | Online, slow, offline, server error on next call |
| Permissions | Location granted or denied, notifications granted or denied |
| App | Update available (soft), update required (hard) |
| Data | Empty orders, many orders, empty vouchers, no notifications |
| Theme | Light, dark, system |
| Reset | Clear everything |

---

## 14. Build phases

Each phase ends with a self-review against section 15 before the next begins. The owner reviews at the end of P1, P3 and P5.

| Phase | Deliverable | Output check |
|---|---|---|
| P0 Foundations | Copy and adapt tokens, components, router, store, mock API; component gallery | Gallery renders; keyboard and focus work |
| P1 Entry and Home | Welcome, sign up, OTP, details, login, forgot and reset, Home with active-order card and categories | Every error state reachable; **owner review of look and feel** |
| P2 Send a package | Where, What, Who, Price, Finding with offers, edge states | Bidding states match backend doc |
| P3 Business partners | Partners, Partner menu, Cart, Checkout with delivery or pickup | Fee, radius and minimum-order states; **owner review** |
| P4 Pay and Track | Review and pay, results, Order screen for both types, handover code, chat, call, cancel, rate | End-to-end works for both order types |
| P5 Orders, Offers, Account | Orders (active and past, reorder), vouchers, referral, addresses, cards, profile, security, notifications, help, delete account; **owner review** | Empty, loading, error states present |
| P6 Polish and QA | Motion, skeletons, offline, accessibility pass, copy pass, dark theme, cross-viewport test | Acceptance checklist complete |
| P7 Handoff | `APP-DEVELOPER-HANDOFF.md`, updated `PRODUCT-DOC.md`, deploy | Developer can rebuild without asking |

---

## 15. Acceptance checklist

A screen is done only when all of these are true.

- [ ] Has loading, empty, error and offline states
- [ ] Exactly one primary action
- [ ] Every disabled control explains why
- [ ] Every form validates inline and keeps typed data on error
- [ ] Keyboard reachable, visible focus, labels present
- [ ] Contrast AA, touch targets at least 48 px
- [ ] Copy follows section 11, uses the agreed term for the messenger, and the brand name rule
- [ ] Money and dates formatted consistently
- [ ] Price shown before commitment; cancel cost shown before the confirm button
- [ ] Back behaviour correct; unsaved work never lost silently
- [ ] Works at 360, 390 and 430 px widths, in light and dark, and inside the desktop frame
- [ ] Backend field sources noted in code comments
- [ ] Verified in a real browser (click-through and screenshots)

---

## 16. Open questions for the product owner

| # | Question | Why it matters | Suggested default |
|---|---|---|---|
| Q1 | **Resolved by the backend:** the order tracking timeline already says "Mover picking up" and "Business Partner accepted". The prototype uses **mover** and **business partner**. | The User app said "messenger", "driver" and "rider" in different places | **Mover** (confirm) |
| Q2 | Four tabs (Home, Orders, Offers, Account) or three (Offers folded into Account)? | Offers is small today (voucher and referral) | Four, while referral and vouchers are growth tools |
| Q3 | Keep the customer-set fare and bidding for packages, or move to a fixed price with optional tip? | Bidding is the current product and the backend is built around it | **Keep bidding**, add a suggested fare and make it easy |
| Q4 | Should customers be able to **schedule** a delivery for later? | Natural answer to "no messenger accepted", but the backend has no scheduling | Not in v1; show as a future idea only |
| Q5 | Why does the app ask for a phone number and OTP before paying? Is it a Flutterwave requirement or a fraud control? | If it is ours, we can remove it; if the provider's, we keep the provider's step only | Remove ours; keep the provider challenge |
| Q6 | Should the user app support **pickup** orders from business partners now? | Backend supports it; the app may not send it today | **Yes**, delivery or pickup toggle |
| Q7 | Keep Facebook sign-in? | Fewer providers is simpler; Google and Apple cover most users | Keep Google and Apple, decide on Facebook with data |
| Q8 | Dark theme in v1? | The brand language supports it; costs more review time | Yes, same as the Mover |
| Q9 | Help: in-app FAQ and contact, or keep the external page? | In-app needs content and maybe an endpoint (B7) | In-app, using the new contact endpoint |
| Q10 | Which category tiles are real today? | Decides whether the redesign lists 12 categories or fewer | Show only categories that return partners |

---

## 17. Deliverables and next steps

1. Owner reviews this plan and answers Q1 to Q10.
2. Verify the items in `AUDIT.md` section 5 against the app and backend.
3. Build P0 and P1, then review the look and feel before building more.
4. Keep this plan updated in the same pass as the prototype, not afterwards.
5. At the end: handoff document, backend request status, deploy.

## 13. Build status and gap audit (prototype complete)

The prototype covers every route in section 3. A side-by-side pass against the mover prototype found these gaps, all now filled:

| Area | Mover has | User prototype now |
|---|---|---|
| Live-work tab | A Trip tab appears in the bar while a trip is active | A **Track** tab appears in the middle of the bar while any order is live. One live order opens its full screen. Several show a list. Green dot plus unread-message count on the tab. |
| Messaging | Chat with the customer, quick replies, unread badge on the trip screen, incoming message toast, retry on failure, closed after the trip | Chat with the mover (`POST /user/chat`, messages from Firestore). Quick replies, unread badge on the order screen and the Track tab, incoming message toast that opens the chat, "Not sent, tap to retry", chat closed after delivery with history kept. Demo panel: "Mover sends a chat message". The mover also messages on its own once it collects an order. |
| Permissions | Location and camera prompts, switches in Settings | Location then notification prompt on first Home visit, both skippable. Switches in Settings. "Use my current location" in the address picker. |
| Failure states | Request timeouts, declines | Demo panel: decline next payment, fail next request, offline, **business declines an order** (refund path), **mover cancels** (back to finding a mover). |
| Delivered | Trip-done celebration | Order screen shows a rate card on top once delivered. Proof of delivery, receipt, reorder. |
| Support | Help with FAQ and contact | Help with FAQ, contact, and **My reports** (the list of reports sent from an order, backend request B18). |
| New account | Starts empty | Sign-up resets to an empty account: no orders, addresses or cards, only the welcome voucher notification. |
| Cart | n/a | Adding from a second business asks before starting a new cart. |
| Cards | n/a | "Make default"; pay screen preselects the default card. |

Category tiles use the original photo icons from the current app (`lib/assets/images`), each on a tint of its own colour. Light, dark and system theme are in Settings.

Still open: a splash screen (the mover has one, the user app opens straight to Welcome or Home), editing a saved address (delete and re-add for now), and the answers to the open questions in section 12.

### Parked for later: receiver tracking page (N1 / B15)
The in-app Share tracking screen exists with a placeholder link. The public page the link opens, and its backend, are decided but not built. See "B15 detail" in `BACKEND-REQUESTS.md`.

### Added after the flow audit
- Order screen now covers every step the backend has: mover assigned, mover at the business, handover confirmed, no mover found, mover cancelled, mover no-show, business declined (with reason), business did not answer (10 minute rule).
- Report a problem: delivered partner orders use the existing refund endpoint (reason, items, photo, review over ₦5,000). Other problems use a support report.
- See `FLOW-AUDIT.md` for the scenarios and `DECISIONS.md` for what the owner decided.
