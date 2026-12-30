import { h, field, passwordField, button, gateButton } from "../ui.js";
import { authLayout, socialButtons } from "./_auth.js";
import { call, friendly, ApiError } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

// POST /auth/user/login: one field for email or phone number (login_content.dart: "Email/Phone number").
export default function () {
  const id = field({ label: "Email or phone number", name: "id", autocomplete: "username", value: "adaeze.nwosu@gmail.com", validate: (v) => (v.trim() ? "" : "Enter your email or phone number") });
  const pw = passwordField({ label: "Password", name: "password", value: "LocalTest123", placeholder: "Your password" });
  const submit = button("Log in", { onClick: async () => {
    if (!id.valid) return id.setError("Enter your email or phone number");
    if (!pw.value) return pw.setError("Enter your password");
    try {
      await call(() => { if (pw.value === "wrong") throw new ApiError("AUTH", "Email, phone or password is not correct."); });
      store.update("session.loggedIn", true);
      go("/home", { replace: true });
    } catch (e) { pw.setError(friendly(e)); }
  } });
  gateButton(submit, () => id.valid && !!pw.value);
  return authLayout({
    back: false, small: "welcome back,", kick: "Log in", title: "good to see you",
    subtitle: "Pick up where you left off.",
    body: h("form.stack.gap-4", { onsubmit: (e) => { e.preventDefault(); submit.click(); } }, id.el, pw.el,
      h("div", { style: { textAlign: "right" } }, h("a", { href: "#/forgot", text: "Forgot password?" })), socialButtons()),
    footer: [submit, h("p.center.muted.small", {}, "New to Sonic? ", h("a", { href: "#/signup", text: "Create an account" }))],
  });
}
