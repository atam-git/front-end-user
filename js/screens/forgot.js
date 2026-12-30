import { h, field, button, gateButton } from "../ui.js";
import { authLayout } from "./_auth.js";
import { call, rules, friendly } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

// POST /auth/user/reset-password-request. The backend emails a link that opens the app on the reset screen (deep link).
export default function () {
  const email = field({ label: "Email", name: "email", type: "email", inputmode: "email", autocomplete: "email", placeholder: "the email you signed up with", validate: rules.email });
  const sent = h("div.stack.gap-4.hidden", {},
    h("div.banner.banner-success", {}, h("div", {}, h("span.banner-title", { text: "Link sent" }), "Check your inbox and spam folder. The link works for 30 minutes.")),
    h("button.btn.btn-secondary", { type: "button", onclick: () => go("/reset"), text: "Open the link (demo)" }));
  const form = h("div.stack.gap-4", {}, email.el);
  const send = button("Send reset link", { onClick: async () => {
    const e = rules.email(email.value); email.setError(e); if (e) return;
    try { await call(() => {}); form.classList.add("hidden"); sent.classList.remove("hidden"); send.classList.add("hidden"); } catch (x) { email.setError(friendly(x)); }
  } });
  gateButton(send, () => email.valid);
  return authLayout({
    small: "no wahala,", kick: "Password help", title: "reset it",
    subtitle: "Enter the email you registered with. We send you a link to choose a new password.",
    body: h("div.stack.gap-4", {}, form, sent), footer: send,
  });
}
