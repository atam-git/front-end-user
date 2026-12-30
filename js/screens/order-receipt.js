import { h, html, pageHeader, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { naira, dateShort, timeShort } from "../format.js";
import { priceRows, orderTitle } from "../cards.js";

export default function (ctx) {
  const o = store.orderById(ctx.params.id);
  const pkg = o.order_type === "PACKAGE";
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Receipt", subtitle: o.order_number }),
    h("div.content.stack.gap-4", {}, h("div.card.stack.gap-3", {}, h("div.center", {}, h("img", { src: "assets/img/logo-color.png", alt: "Sonic Mega Logistics", style: { height: "34px", margin: "0 auto" } }), h("div.small.muted", { text: `${dateShort(o.created_at)} · ${timeShort(o.created_at)}` })), h("div.divider"),
      h("div", {}, h("b", { text: orderTitle(o) }), h("div.small.muted", { text: o.delivery_address })),
      pkg ? h("div.small", { text: `${o.package.size} · ${o.package.category}` }) : h("div.stack.gap-1", {}, ...o.items.map((i) => h("div.row.between", {}, h("span", { text: `${i.quantity} × ${i.name}` }), h("span", { text: naira(i.total_price) })))), h("div.divider"),
      priceRows([!pkg ? ["Items", o.subtotal] : null, ["Delivery", o.is_pickup ? "Free" : o.delivery_fee], ["Service fee", o.service_fee], o.vat ? ["VAT (7.5%)", o.vat] : null, o.discount ? ["Welcome voucher", o.discount, { minus: true }] : null, ["Total paid", o.amount_paid || o.total, { strong: true }]]), o.payment_method ? h("div.small.muted", { text: "Paid with " + o.payment_method }) : null),
      h("div.row.gap-2", {}, h("button.btn.btn-secondary", { style: { flex: 1 }, text: "Share", onclick: () => toast("Share sheet opens here (demo)") }), h("button.btn.btn-secondary", { style: { flex: 1 }, text: "Save as PDF", onclick: () => toast("PDF saved (demo). Needs a backend receipt endpoint, B22.") }))));
}
