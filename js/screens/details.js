import { h, field, passwordField, button, gateButton, toast } from "../ui.js";
import { authLayout } from "./_auth.js";
import { call, rules, passwordChecks, friendly } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { VOUCHERS } from "../mock-data.js";

// POST /auth/user/complete-registration. After this the customer is signed in. No "Signup successful, now log in again" detour.
export default function () {
  const pending = store.get().session.pending || {};
  const name = field({ label: "Full name", name: "name", autocomplete: "name", validate: (v) => (/^[A-Za-z][A-Za-z '\-]+ +[A-Za-z][A-Za-z '\-]*$/.test(v.trim()) ? "" : "Enter your first and last name") });
  const checks = h("ul.checklist");
  const paint = (v) => checks.replaceChildren(...passwordChecks(v).map((c) => h("li", { class: c.ok ? "ok" : "", text: c.label })));
  const pw = passwordField({ label: "Password", name: "pw", autocomplete: "new-password", onInput: paint });
  const pw2 = passwordField({ label: "Confirm password", name: "pw2", autocomplete: "new-password" });
  paint("");
  const done = button("Create my account", { onClick: async () => {
    const e = [name.setError(name.valid ? "" : "Enter your first and last name"), pw.setError(rules.password(pw.value)), pw2.setError(pw.value === pw2.value ? "" : "Passwords do not match")];
    if (!name.valid || rules.password(pw.value) || pw.value !== pw2.value) return;
    try {
      await call(() => {}, { ms: 800 });
      const [first, ...rest] = name.value.trim().split(/\s+/);
      store.set((s) => ({ ...s, session: { ...s.session, loggedIn: true, onboarded: true, pending: null, justJoined: true }, user: { ...s.user, first_name: first, last_name: rest.join(" "), email: pending.email || s.user.email, phone: pending.phone || s.user.phone }, vouchers: structuredClone(VOUCHERS),
        // A brand new account starts empty: no orders, saved places or cards, only the welcome voucher notification.
        orders: [], senderAddresses: [], receiverAddresses: [], cards: [], favorites: [], recentPlaces: [], tickets: [], bids: {}, chat: {}, chatUnread: {}, cart: null, draft: { send: null, checkout: null },
        referral: { code: (first.slice(0, 4) + "7K2Q").toUpperCase(), history: [] },
        notifications: [{ id: "n-welcome", type: "BROADCAST", title: "Welcome voucher unlocked", message: "You have ₦1,000 off your first order. It applies automatically at checkout.", is_read: false, order_id: null, created_at: new Date().toISOString() }] }));
      go("/home", { replace: true });
    } catch (x) { pw.setError(friendly(x)); }
  } });
  gateButton(done, () => name.valid && !rules.password(pw.value) && pw.value === pw2.value);
  return authLayout({
    small: "last step,", kick: "Step 2 of 2", mood: "deep", title: "about you",
    subtitle: "Your name helps movers and business partners know who they are delivering to.",
    body: h("form.stack.gap-4", { onsubmit: (e) => e.preventDefault() }, name.el, pw.el, checks, pw2.el),
    footer: done,
  });
}
