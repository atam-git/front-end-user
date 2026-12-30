import { h, html, button, toast, pageHeader, field } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call } from "../api.js";
import { activeOrders } from "../service.js";

// Backend: DELETE /user/account. Blocked while an order is in progress.
export default function () {
  const blocked = activeOrders().length > 0;
  const conf = field({ label: "Type DELETE to confirm", name: "del", placeholder: "DELETE" });
  const btn = button("Delete my account", { kind: "btn-danger", disabled: true, onClick: async () => { await call(() => {}, { ms: 900 }); store.reset(); toast("Account deleted"); go("/welcome", { replace: true }); } });
  conf.input.addEventListener("input", () => { btn.disabled = conf.value !== "DELETE" || blocked; btn.gate = null; });
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Delete account" }), h("div.content.stack.gap-4", {}, h("div.banner.banner-danger", {}, html(icon("alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: "This cannot be undone" }), "Your orders, addresses, cards and vouchers are removed.")), blocked ? h("div.banner.banner-warning", {}, html(icon("nav", "ico-sm")), "Wait until your order in progress arrives, or cancel it.") : null, conf.el), h("div.footer-bar", {}, btn));
}
