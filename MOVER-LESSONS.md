# What the Mover redesign taught us

Written for: the product owner and the app developer, before the User app redesign starts.

## 1. What the Mover redesign was for

The Mover (driver) app worked, but it made people struggle. Verification was the worst case: three banners for one idea, a checklist that contradicted itself, a blank spinner that opened a third-party widget with no preparation, and a checkmark that meant "submitted" while the backend meant "verified". Around that sat smaller problems: duplicate screen trees for register and edit, a vehicle picker that hid options, a success screen followed by a forced second login, wrong icons, wrong labels.

The redesign had four aims:

1. **Remove restrictions.** Ask for nothing the backend, the ID check or the device already knows (the friction audit cut NIN, BVN and licence text fields, three vehicle photos, typing the bank holder name, and more).
2. **Reimagine the experience, not just the skin.** One status card instead of three banners, one hub for verification, one shell for navigation, honest wording.
3. **Use what the backend already offers** (account status sections, approval pop-up, notification types) that the app never used.
4. **Give the developer an unambiguous target.** A clickable prototype plus a handoff document, instead of screenshots and opinions.

## 2. How it was run

| Step | What happened | Artefact |
|---|---|---|
| Audit | Read the Flutter source and the backend, listed what is good and what is wrong, with file references | `PLAN.md` sections 1 and 13 |
| Principles | Wrote 11 rules every screen is checked against | `PLAN.md` section 2 |
| Information architecture | Rebuilt navigation: four tabs, one shell | `PLAN.md` section 3 |
| Centrepiece | Designed the hardest flow (verification) first and fully | `PLAN.md` section 4 |
| Screen inventory | One row per screen: what it replaces, what it shows, which fields feed it | `PLAN.md` section 5 |
| Backend asks | Wrote new endpoints and fields as requests, with priority | `BACKEND-REQUESTS.md` |
| Design system | Tokens, components, copy rules, taken from the new brand language | `PLAN.md` section 7 |
| Prototype | HTML, CSS and ES modules, hash router, store, mock API with latency and failure injection, a demo panel to jump between states | `sonic-mover-redesign/` |
| Review loops | Owner reviewed, bugs and wording fixed, backend re-read to keep the prototype honest | `PLAN.md` sections 14 to 27 |
| Handoff | Colour, type, motion, shell, shared behaviours, per-screen notes | `APP-DEVELOPER-HANDOFF.md` |
| Backend | Additive changes shipped separately on a feature branch | `BACKEND-REQUESTS.md` |
| Deploy | Static site on Vercel so anyone can click through | `sonic-mover.vercel.app` |

## 3. What worked (reuse it)

- **Audit before design.** Every claim about the old app had a file name next to it, so arguments were about evidence.
- **Design the hardest flow first.** Verification forced the status model and visual language that every other screen then reused.
- **A demo panel beside the phone frame.** Reviewers jumped to "suspended", "rejected", "offline" or "server error" without clicking through setup. States that are hard to reach are the states that get skipped in review.
- **Mock API with latency and failure injection.** Loading, empty, error and offline states were designed because they could be triggered.
- **The "cut" list.** Section 13 of the Mover plan states what was removed and why it was safe. This is what makes a redesign feel better, not just look better.
- **Backend asks as a document.** The developer and the owner see the whole list, with a rollout-safety section that says what can ship without breaking the live app.
- **Honest wording.** "Under review" is never "Verified". Server reasons are shown verbatim. Money is shown before it is charged.
- **Brand language over the old palette.** Sonic red grounds, Archivo italic headlines with a Fraunces accent word, pill buttons, large rounded cards, starburst shapes, floating-label fields.

## 4. What to avoid

- **Do not treat backend docs as current.** Some Mover assumptions were corrected after re-reading code. The User app already differs from `VENDOR_DELIVERY_USER_APP.md` (for example, the order tracking screen now polls and shows the handover code, which the July audit said it did not). Verify against the source.
- **Do not change the app repos.** The owner was explicit. Backend exposes, the developer builds.
- **Do not design around a backend bug.** Where the backend is inconsistent, request the fix and note the workaround, instead of baking the bug into the design.
- **Do not let the prototype outgrow the plan.** Every time the prototype changed behaviour, the plan was updated in the same pass (the long tail of sections 14 to 27 in the Mover plan exists because this was done late).

## 5. What carries over to the User app

| Carries over unchanged | Needs a customer-specific answer |
|---|---|
| Colour tokens, moods, type scale, shape, motion | Tone: customers are not workers, so warmer and quicker, fewer instructions |
| Component library (buttons, fields, sheets, toasts, chips, skeletons, segmented control, OTP) | Map use: the customer picks places, the mover follows a route |
| Hash router, store, mock API, demo panel, pull-to-refresh, theme (light, dark, system) | Money: customers pay, so price clarity and payment confidence matter more than earnings charts |
| Status-card idea: one component for "what is happening now" | Active order card on Home instead of account status card |
| Sheets instead of dialogs, gated buttons, "say why" for every disabled control | Two order types (package bidding and business-partner orders) in one coherent flow |
| Copy rules: sentence case, verbs on buttons, never raw server text | Wording: "messenger" and "mover" must be chosen once (see open questions in `PLAN.md`) |
