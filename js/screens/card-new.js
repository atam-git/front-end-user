import { h, html, field, button, gateButton, toast, pageHeader } from "../ui.js";
import * as store from "../store.js";
import { call } from "../api.js";
import { go } from "../router.js";
import { icon } from "../icons.js";

// Real app: opens Flutterwave's hosted card page (we never see the number). Test card values for the demo only.
export default function (ctx) {
  const num = field({ label: "Card number", name: "num", inputmode: "numeric", maxlength: 19, value: "5399 8383 8383 8381", validate: (v) => (v.replace(/\s/g, "").length >= 15 ? "" : "Enter the full card number") });
  const exp = field({ label: "Expiry", name: "exp", value: "12/30", placeholder: "MM/YY", validate: (v) => (/^\d\d\/\d\d$/.test(v) ? "" : "Use MM/YY") }), cvv = field({ label: "CVV", name: "cvv", inputmode: "numeric", maxlength: 4, value: "123", validate: (v) => (/^\d{3,4}$/.test(v) ? "" : "3 or 4 digits") });
  const save = button("Save card", { onClick: async () => { await call(() => store.update("cards", (l) => [...l, { id: "card-" + Date.now(), first_6digit: num.value.replace(/\s/g, "").slice(0, 6), last_4digit: num.value.replace(/\s/g, "").slice(-4), issuer: "DEMO BANK", country: "NG", type: num.value.startsWith("4") ? "VISA" : "MASTERCARD", expiry: exp.value, is_default: !l.length }]), { ms: 1000 }); toast("Card saved", { type: "success" }); const r = ctx.params.returnTo; r ? go(r, { replace: true }) : history.back(); } });
  gateButton(save, () => num.valid && exp.valid && cvv.valid);
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Add a card" }), h("div.content.stack.gap-4", {}, h("div.banner.banner-info", {}, html(icon("lock", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Demo card" }), "Prefilled with Flutterwave's test card. The real app uses their secure page.")), num.el, h("div.row.gap-3", {}, h("div", { style: { flex: 1 } }, exp.el), h("div", { style: { flex: 1 } }, cvv.el))), h("div.footer-bar", {}, save));
}
