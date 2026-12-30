import { h, html, pageHeader, emptyState, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira } from "../format.js";
import { partnerById, voucherInfo } from "../service.js";
import { cartSubtotal } from "./partner.js";
import { priceRows } from "../cards.js";

export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const paint = () => {
    const c = store.get().cart;
    if (!c || !c.items.length) return root.replaceChildren(pageHeader({ title: "Your cart" }), emptyState({ ic: "box", title: "Your cart is empty", text: "Pick a business partner and add something.", action: h("button.btn.btn-primary", { text: "Browse", onclick: () => go("/home") }) }));
    const p = partnerById(c.vendor_id), sub = cartSubtotal(c), short = Math.max(0, p.minimum_order - sub), v = voucherInfo();
    const setQty = (i, d) => store.update("cart", { ...c, items: c.items.map((x, k) => (k === i ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0) });
    root.replaceChildren(pageHeader({ title: "Your cart", subtitle: p.name, right: h("button.btn.btn-ghost.btn-sm", { text: "Clear", onclick: async () => { if (await confirmDialog({ title: "Clear cart?", message: "Everything in it will be removed.", confirmLabel: "Clear" })) store.update("cart", null); } }) }),
      h("div.content.stack.gap-4", {},
        h("div.list", {}, ...c.items.map((x, i) => h("div.list-row.no-lead", {}, h("div.grow", {}, h("b", { text: x.name }), x.add_ons.length ? h("div.small.muted", { text: x.add_ons.map((a) => a.name).join(", ") }) : null, x.note ? h("div.small.muted", { text: "Note: " + x.note }) : null, h("div", { text: naira((x.unit_price + x.add_ons.reduce((a, b) => a + b.price, 0)) * x.qty) })),
          h("div.qty", {}, h("button", { "aria-label": "Less", html: icon("minus", "ico-sm"), onclick: () => setQty(i, -1) }), h("b", { text: x.qty }), h("button", { "aria-label": "More", html: icon("plus", "ico-sm"), onclick: () => setQty(i, 1) }))))),
        h("button.btn.btn-secondary", { text: "Add more items", onclick: () => go("/partner/" + p.id) }),
        h("div.card", {}, priceRows([["Items", sub], v.has_voucher ? ["Welcome voucher", Math.min(v.remaining, sub), { minus: true, note: "Applied at checkout" }] : null])),
        short ? h("div.banner.banner-warning", {}, html(icon("info", "ico-sm")), h("div", {}, h("span.banner-title", { text: `Add ${naira(short)} more` }), `${p.name} needs at least ${naira(p.minimum_order)} per order.`)) : null),
      h("div.footer-bar", {}, h("button.btn.btn-primary", { disabled: !!short, text: "Continue to checkout", onclick: () => go("/checkout") })));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  return root;
}
