import { h, html, pageHeader, button, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call, friendly } from "../api.js";
import { naira } from "../format.js";
import { requestRefund, REFUND_REASONS, REFUND_REVIEW_LIMIT } from "../service.js";

// Two paths. A delivered partner order uses the refund endpoint that already exists (POST /order/refund-request): reason, items, photo.
// Everything else (late, rude mover, wrong charge, package problems) is a support report (backend request B18).
const GENERIC = [["Very late", "clock"], ["Mover was rude", "user"], ["Charged wrongly", "wallet"], ["Package damaged", "alert"], ["Something else", "help"]];
const NEEDS_PHOTO = ["wrong_item", "spoiled_or_cold", "allergic_reaction", "safety_issue"];

export default function (ctx) {
  const id = ctx.params.id, o = store.orderById(id);
  const canRefund = o && o.order_type === "VENDOR" && o.order_status === "DELIVERED" && !["REFUND_PENDING", "REFUNDED"].includes(o.payment_status);
  return canRefund && !ctx.params.other ? refundFlow(o, id) : genericFlow(o, id);
}

function refundFlow(o, id) {
  let reason = null, photo = false; const qty = {};
  o.items.forEach((i) => (qty[i.id] = 0));
  const reasons = h("div.stack.gap-2"), itemsBox = h("div.stack.gap-2"), photoBox = h("div"), summary = h("div"), cta = button("Request refund", { disabled: true, onClick: async () => {
    try { const items = Object.entries(qty).filter(([, q]) => q > 0).map(([item_id, quantity]) => ({ item_id, quantity })); const r = await requestRefund(id, { reason, items, details: note.value.trim(), photo });
      toast(r.review ? "Sent for review. We reply within 24 hours." : "Refund requested", { type: "success" }); go("/order/" + id, { replace: true }); } catch (e) { toast(friendly(e), { type: "error" }); }
  } });
  const note = h("textarea", { rows: 3, maxlength: 500, placeholder: "Tell us what happened (optional)", style: { width: "100%", border: "1px solid var(--line)", borderRadius: "16px", padding: "12px 14px", fontSize: "16px" } });
  const total = () => reason === "not_delivered" ? o.subtotal : o.items.reduce((a, i) => a + i.unit_price * (qty[i.id] || 0), 0);
  const ok = () => reason && (reason === "not_delivered" || total() > 0) && (!NEEDS_PHOTO.includes(reason) || photo);
  const paint = () => {
    reasons.replaceChildren(...REFUND_REASONS.map(([k, l, ic]) => h("button.size-card", { type: "button", "aria-pressed": String(reason === k), onclick: () => { reason = k; paint(); } }, h("span.sc-ico", { html: icon(ic) }), h("b.grow", { text: l }), reason === k ? html(icon("check")) : null)));
    itemsBox.replaceChildren(...(reason && reason !== "not_delivered" ? [h("div.section-title", { style: { margin: 0 }, text: "Which items?" }), ...o.items.map((i) => h("div.card.row.gap-3", {}, h("div.grow", {}, h("b", { text: i.name }), h("div.small.muted", { text: `${i.quantity} ordered · ${naira(i.unit_price)} each` })),
      h("div.qty", {}, h("button", { "aria-label": "Fewer", html: icon("minus", "ico-sm"), onclick: () => { qty[i.id] = Math.max(0, qty[i.id] - 1); paint(); } }), h("b", { text: qty[i.id] }), h("button", { "aria-label": "More", html: icon("plus", "ico-sm"), onclick: () => { qty[i.id] = Math.min(i.quantity, qty[i.id] + 1); paint(); } }))))] : []));
    photoBox.replaceChildren(...(reason && reason !== "not_delivered" ? [photo ? h("div.proof", { style: { height: "90px" } }, html(icon("image", "ico-lg")), h("span.small", { style: { position: "absolute", left: "12px", bottom: "10px", fontWeight: 700 }, text: "Photo added" }), h("button.btn.btn-sm.btn-secondary", { style: { position: "absolute", right: "10px", bottom: "10px" }, text: "Remove", onclick: () => { photo = false; paint(); } }))
      : h("button.btn.btn-secondary", { type: "button", onclick: () => { photo = true; paint(); } }, html(icon("camera", "ico-sm")), NEEDS_PHOTO.includes(reason) ? "Add a photo (needed)" : "Add a photo (helps)")] : []));
    const t = total();
    summary.replaceChildren(...(reason && t ? [h("div.card.card-tint-info.stack.gap-1", {}, h("b", { text: `Refund up to ${naira(t)}` }), h("div.small", { text: "Only the items are refunded. Delivery and service fees stay." }), t > REFUND_REVIEW_LIMIT ? h("div.small", { style: { fontWeight: 700 }, text: `Claims over ${naira(REFUND_REVIEW_LIMIT)} are checked by our team first, usually within 24 hours.` }) : h("div.small", { text: "Usually refunded within minutes." }))] : []));
    cta.disabled = !ok(); cta.gate = null;
  };
  paint();
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Report a problem", subtitle: `${o.order_number} · delivered` }),
    h("div.content.stack.gap-4", {}, h("div.section-title", { style: { margin: 0 }, text: "What went wrong?" }), reasons, itemsBox, photoBox, summary, note, h("button.btn.btn-ghost.btn-sm", { text: "It is about the mover or the charge", onclick: () => go(`/order/${id}/report?other=1`, { replace: true }) })),
    h("div.footer-bar", {}, cta));
}

function genericFlow(o, id) {
  let kind = null; const list = h("div.stack.gap-2"), note = h("textarea", { rows: 4, maxlength: 500, placeholder: "Tell us what happened", style: { width: "100%", border: "1px solid var(--line)", borderRadius: "16px", padding: "12px 14px", fontSize: "16px" } });
  const cta = button("Send report", { disabled: true, onClick: async () => { await call(() => store.update("tickets", (t) => [{ id: "t-" + Date.now(), order_id: id, kind, note: note.value, status: "OPEN", created_at: new Date().toISOString() }, ...t]), { ms: 800 }); toast("Report sent. We reply within a few hours.", { type: "success" }); go("/order/" + id, { replace: true }); } });
  const paint = () => { list.replaceChildren(...GENERIC.map(([k, ic]) => h("button.size-card", { type: "button", "aria-pressed": String(kind === k), onclick: () => { kind = k; paint(); } }, h("span.sc-ico", { html: icon(ic) }), h("b.grow", { text: k }), kind === k ? html(icon("check")) : null))); cta.disabled = !kind || note.value.trim().length < 5; cta.gate = null; };
  note.addEventListener("input", paint); paint();
  const refunded = o && ["REFUND_PENDING", "REFUNDED"].includes(o.payment_status) && o.refund_request;
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Report a problem", subtitle: o?.order_number }), h("div.content.stack.gap-4", {}, refunded ? h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), "A refund was already requested for this order. This report is for anything else.") : null, list, note, h("div.small.muted", { text: "Support sees your order details." })), h("div.footer-bar", {}, cta));
}
