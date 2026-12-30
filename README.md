# Sonic User app redesign

**Status:** planning only. No prototype has been built yet, and no app or backend code has been changed.

This folder will hold an HTML prototype of the redesigned Sonic **User** app (the customer app: send packages, order from business partners, track and pay). It follows the same method we used for the Mover (driver) app in `../sonic-mover-redesign`.

## Why this project exists

The goal is not to repaint the current app. The goal is to reimagine it:

- Remove restrictions and friction the current app puts in front of customers.
- Make the UI and UX clearly better, using the new Sonic brand language already proven on the website, the vendor dashboard and the Mover prototype.
- Keep every real capability of the current app, and use features the backend already has but the app never uses.
- Produce something the app developer can rebuild in Flutter without guessing.

## How we work (same rules as the Mover redesign)

1. **Prototype first, in plain HTML, CSS and JavaScript.** No build step, no backend, realistic mock data shaped like the real API.
2. **Never edit the mobile app repos.** `sonic-user-app` is read-only reference. The app developer rebuilds the approved design in Flutter.
3. **Backend changes are additive and requested in a document**, never silently assumed. See `BACKEND-REQUESTS.md`.
4. **Plan, review, then build.** Nothing is built until the product owner approves `PLAN.md`.

## Documents in this folder

| File | What it is | Read it when |
|---|---|---|
| `PLAN.md` | The main plan: principles, new information architecture, redesigned flows, screen-by-screen inventory, design system, prototype architecture, build phases, acceptance checklist, open questions | First. This is the document to approve |
| `AUDIT.md` | Evidence from the current app: every screen, every flow, and every friction point with the source file it came from | You want to check a claim in the plan |
| `PRODUCT-DOC.md` | Product framing: problem, goals, non-goals, users, requirements, business rules, success measures | You need the "why" and "what" without the screen detail |
| `BACKEND-REQUESTS.md` | New or changed backend behaviour the redesign wants, with priority and rollout safety | You work on the backend |
| `DECISIONS.md` | Decisions made by the owner during the build, with reasons, and what is still open | You |
| `FLOW-AUDIT.md` | One order followed through business, customer and mover, with the gaps found and scenarios tested | You, backend developer |
| `MOVER-LESSONS.md` | What the Mover redesign was for, how it was run, what worked, what to reuse and what to avoid | You want the reasoning behind the method |

Documents that come **after** the prototype is approved (not written yet): `APP-DEVELOPER-HANDOFF.md` (tokens, components and screen behaviour for Flutter), the updated `PRODUCT-DOC.md`, and a deploy note.

## Reference material

- Mover prototype: `../sonic-mover-redesign` (live at sonic-mover.vercel.app). Its `PLAN.md`, `PRODUCT-DOC.md`, `APP-DEVELOPER-HANDOFF.md` and `BACKEND-REQUESTS.md` are the templates for these documents.
- Current User app (read only): `../sonic-user-app/lib`.
- Backend: `../sonic-back-end/src` and `../sonic-back-end/docs` (`PACKAGE_DELIVERY_USER_APP.md`, `VENDOR_DELIVERY_USER_APP.md`, `VOUCHER_FRONTEND_GUIDE.md`, `MOBILE_APP_DEVELOPER_GUIDE.md`).
- Brand: `../sonic-web` and `../sonic-vendor-dashboard` landing pages, and the `sonic-driver-check` design source used for the Mover.
- Brand name rule: full name **Sonic Mega Logistics**, short **Sonic Mega**, never "SonicMega".
