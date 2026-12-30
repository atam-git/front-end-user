import { h, field, button, gateButton, toast, pageHeader } from "../ui.js";
import * as store from "../store.js";
import { rules, call } from "../api.js";
import { initials } from "../format.js";

// Backend: PUT /user/profile (first_name, last_name, phone). Email changes are not supported by the backend, so email is read-only.
export default function () {
  const u = store.get().user;
  const fn = field({ label: "First name", name: "fn", value: u.first_name, validate: rules.name("First name") }), ln = field({ label: "Last name", name: "ln", value: u.last_name, validate: rules.name("Last name") });
  const em = field({ label: "Email", name: "em", value: u.email || "", readonly: true, help: "Email cannot be changed here." }), ph = field({ label: "Phone", name: "ph", value: (u.phone || "").replace("+234", "0"), inputmode: "tel", validate: rules.phone });
  const save = button("Save changes", { onClick: async () => { await call(() => store.update("user", { ...store.get().user, first_name: fn.value.trim(), last_name: ln.value.trim(), phone: ph.value.replace(/^0/, "+234") })); toast("Profile saved", { type: "success" }); history.back(); } });
  gateButton(save, () => fn.valid && ln.valid && ph.valid);
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Profile" }), h("div.content.stack.gap-4", {}, h("div.center", {}, h("span.mv-ava", { style: { width: "84px", height: "84px", fontSize: "28px", margin: "0 auto" }, text: initials(`${u.first_name} ${u.last_name}`) })), fn.el, ln.el, em.el, ph.el), h("div.footer-bar", {}, save));
}
