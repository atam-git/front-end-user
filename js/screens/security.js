import { h, passwordField, button, gateButton, toast, pageHeader } from "../ui.js";
import { rules, passwordChecks, call } from "../api.js";

// POST /user/change-password { old_password, new_password }.
export default function () {
  const checks = h("ul.checklist"), old = passwordField({ label: "Current password", name: "o", autocomplete: "current-password" });
  const pw = passwordField({ label: "New password", name: "n", autocomplete: "new-password", onInput: (v) => paint(v) }), pw2 = passwordField({ label: "Confirm new password", name: "c", autocomplete: "new-password" });
  const paint = (v = "") => checks.replaceChildren(...passwordChecks(v).map((c) => h("li", { class: c.ok ? "ok" : "", text: c.label }))); paint();
  const save = button("Update password", { onClick: async () => { await call(() => {}); toast("Password updated", { type: "success" }); history.back(); } });
  gateButton(save, () => !!old.value && !rules.password(pw.value) && pw.value === pw2.value);
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Security" }), h("div.content.stack.gap-4", {}, old.el, pw.el, checks, pw2.el), h("div.footer-bar", {}, save));
}
