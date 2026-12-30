import { h, html, pageHeader, button, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { review } from "../service.js";
import { partnerById } from "../service.js";
import { MOVERS, moverName } from "../mock-data.js";
import { friendly } from "../api.js";

// Rate the mover and the business partner on one screen. Backend POST /order/review takes driver and vendor ratings.
const TAGS = ["On time", "Polite", "Careful with my order", "Great packaging", "Fast"];
function Stars(label, onChange) {
  let v = 0; const row = h("div.rate-stars", { role: "radiogroup", "aria-label": label });
  const paint = () => row.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h("button", { type: "button", class: n <= v ? "on" : "", "aria-label": `${n} star${n > 1 ? "s" : ""}`, html: icon("star"), onclick: () => { v = n; onChange(n); paint(); } })));
  paint(); return { el: row, get value() { return v; } };
}
export default function (ctx) {
  const id = ctx.params.id, o = store.orderById(id);
  const m = MOVERS.find((x) => x.public_id === o?.driver_id), p = o?.vendor_id ? partnerById(o.vendor_id) : null;
  const tags = new Set(); let ok = () => {};
  const dr = Stars("Rate mover", () => ok()), vr = p ? Stars("Rate business", () => ok()) : null, note = h("textarea", { rows: 3, maxlength: 300, placeholder: "Anything to add? (optional)", style: { width: "100%", border: "1px solid var(--line)", borderRadius: "16px", padding: "12px 14px", fontSize: "16px" } });
  const cta = button("Submit", { disabled: true, onClick: async () => { try { await review(id, { driver_rating: dr.value, vendor_rating: vr?.value || null, tags: [...tags], comment: note.value }); toast("Thanks for the feedback", { type: "success" }); go("/order/" + id, { replace: true }); } catch (e) { toast(friendly(e), { type: "error" }); } } });
  ok = () => { cta.disabled = !dr.value || (vr && !vr.value); cta.gate = null; };
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Rate your delivery", subtitle: o?.order_number }),
    h("div.content.stack.gap-5", {}, h("div.card.stack.gap-3.center", {}, h("b", { text: m ? moverName(m) : "Your mover" }), dr.el, h("div.hscroll", { style: { justifyContent: "center", flexWrap: "wrap" } }, ...TAGS.map((t) => { const b = h("button.pill", { type: "button", "aria-pressed": "false", text: t, onclick: () => { tags.has(t) ? tags.delete(t) : tags.add(t); b.setAttribute("aria-pressed", String(tags.has(t))); } }); return b; }))),
      vr ? h("div.card.stack.gap-3.center", {}, h("b", { text: p.name }), vr.el) : null, note), h("div.footer-bar", {}, cta));
}
