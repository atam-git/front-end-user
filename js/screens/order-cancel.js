import { h, html, pageHeader, button, toast, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira } from "../format.js";
import { cancelQuote, cancelOrder } from "../service.js";
import { friendly } from "../api.js";

// Backend: PUT /order/cancel (package) or /order/cancel-vendor-order with cancel reason. The cost is shown BEFORE the button (request B8 adds a server-side quote).
const REASONS = ["Changed my mind", "Ordered by mistake", "Takes too long", "Wrong address", "Found another option", "Other"];
export default function (ctx) {
  const id = ctx.params.id, o = store.orderById(id);
  if (!o) { setTimeout(() => go("/orders", { replace: true })); return h("div"); }
  const q = cancelQuote(o);
  let reason = null;
  const list = h("div.stack.gap-2"), cta = button("Cancel order", { kind: "btn-danger", disabled: true, onClick: async () => {
    if (!await confirmDialog({ title: "Cancel this order?", message: q.fee ? `A ${naira(q.fee)} fee applies. You get ${naira(q.refund)} back.` : q.refund ? `You get ${naira(q.refund)} back.` : "This cannot be undone.", confirmLabel: "Yes, cancel", cancelLabel: "Keep order" })) return;
    try { await cancelOrder(id, reason); toast("Order cancelled", { type: "success" }); go("/order/" + id, { replace: true }); } catch (e) { toast(friendly(e), { type: "error" }); }
  } });
  const paint = () => { list.replaceChildren(...REASONS.map((r) => h("button.size-card", { type: "button", "aria-pressed": String(reason === r), onclick: () => { reason = r; paint(); } }, h("b.grow", { text: r }), reason === r ? html(icon("check")) : null))); cta.disabled = !reason || !q.allowed; cta.gate = null; };
  paint();
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Cancel order", subtitle: o.order_number }),
    h("div.content.stack.gap-4", {}, h("div.banner." + (q.allowed ? (q.fee ? "banner-warning" : "banner-info") : "banner-danger"), {}, html(icon(q.allowed ? "info" : "alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: q.allowed ? (q.fee ? `Cancelling costs ${naira(q.fee)}` : "Free to cancel") : "Cannot cancel now" }), q.note, q.refund ? h("div", { style: { marginTop: "4px", fontWeight: 700 }, text: `Refund: ${naira(q.refund)}` }) : null)),
      q.allowed ? h("div.section-title", { style: { margin: 0 }, text: "Why are you cancelling?" }) : h("button.btn.btn-secondary", { text: "Report a problem instead", onclick: () => go(`/order/${id}/report`, { replace: true }) }), q.allowed ? list : null),
    q.allowed ? h("div.footer-bar", {}, cta) : null);
}
