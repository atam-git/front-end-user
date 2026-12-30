import { h, html } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira } from "../format.js";
import { heroScreen } from "../hero.js";
import { confetti } from "../confetti.js";
import { orderTitle } from "../cards.js";

export default function (ctx) {
  const o = store.orderById(ctx.params.id);
  if (!o) { setTimeout(() => go("/orders", { replace: true })); return h("div"); }
  setTimeout(() => { try { confetti(); } catch {} }, 300);
  const pkg = o.order_type === "PACKAGE";
  return heroScreen({ mood: "deep", back: false, kick: "Payment received", small: pkg ? "mover is" : "order", big: pkg ? "on the way" : "placed", sub: `${naira(o.amount_paid)} paid to Sonic Mega Logistics.${o.discount ? ` Voucher saved you ${naira(o.discount)}.` : ""}`,
    body: h("div.stack.gap-4", {}, h("div.card.row.gap-3", {}, h("span.lead.tint-success", { html: icon("check") }), h("div", {}, h("b", { text: orderTitle(o) }), h("div.small.muted", { text: "Order " + o.order_number }))),
      h("p.muted", { text: pkg ? "Your mover is heading to the pickup point. You can follow them live." : o.is_pickup ? "The business is getting your order ready. You will get a code to collect it." : "The business has your order. A mover collects it when it is ready." })),
    footer: h("div.stack.gap-2", {}, h("button.btn.btn-primary", { text: "Track order", onclick: () => go("/order/" + o.order_id, { replace: true }) }), h("button.btn.btn-ghost", { text: "Back to home", onclick: () => go("/home", { replace: true }) })) });
}
