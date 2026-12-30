import { h, field, button, gateButton } from "../ui.js";
import { authLayout, socialButtons } from "./_auth.js";
import { call, rules, friendly } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

// One field for email or phone (the app's two tabs are merged). Backend: POST /auth/user/select-method-register { email | phone, method }.
const kind = (v) => (v.includes("@") ? "email" : /^[0+\d][\d\s]*$/.test(v.trim()) ? "phone" : "");
const check = (v) => (kind(v) === "email" ? rules.email(v) : kind(v) === "phone" ? rules.phone(v) : "Enter your email or an 11 digit phone number");

export default function () {
  const id = field({ label: "Email or phone number", name: "id", inputmode: "email", autocomplete: "username", placeholder: "you@example.com or 0803 123 4567", validate: check });
  const terms = h("input", { type: "checkbox" });
  const termErr = h("div.error.hidden", { text: "Agree to the terms to continue" });
  const submit = button("Continue", { onClick: async () => {
    const e = check(id.value); id.setError(e); termErr.classList.toggle("hidden", terms.checked);
    if (e || !terms.checked) return;
    try {
      await call(() => {});
      const k = kind(id.value);
      store.update("session.pending", { kind: "signup", method: k === "email" ? "email" : "sms", email: k === "email" ? id.value : "", phone: k === "phone" ? id.value : "" });
      go("/otp");
    } catch (x) { id.setError(friendly(x)); }
  } });
  gateButton(submit, () => id.valid && terms.checked);
  return authLayout({
    back: false, small: "welcome,", kick: "New to Sonic", title: "let's get you in",
    subtitle: "Send a package or order from a business partner near you.",
    body: h("form.stack.gap-4", { onsubmit: (e) => e.preventDefault() }, id.el,
      h("label.check-row", {}, terms, h("span", {}, "I agree to the ", h("a", { href: "#/signup", text: "Terms of Service" }), " and ", h("a", { href: "#/signup", text: "Privacy Policy" }), ".")), termErr, socialButtons()),
    footer: [submit, h("p.center.muted.small", {}, "Already have an account? ", h("a", { href: "#/login", text: "Log in" }))],
  });
}
