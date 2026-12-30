import { h, html, pageHeader, button } from "../ui.js";
import { icon } from "../icons.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { naira } from "../format.js";
import { placePicker } from "./_places.js";
import { distanceKm, PRICING, deliveryFeeFor } from "../mock-data.js";
import { priceRows } from "../cards.js";
import { patch } from "./_send.js";

// Recommended N13: price before you commit. Uses the admin-managed pricing (platform_settings), so it always matches the real charge.
export default function () {
  let a = null, b = null; const out = h("div.card"), mk = (label, key) => h("button.card.row.gap-3", { type: "button", style: { textAlign: "left", width: "100%" }, onclick: async () => { const r = await placePicker({ title: label, kind: key === "a" ? "sender" : "receiver" }); if (r) { key === "a" ? (a = r) : (b = r); paint(); } } }, h("span.lead.tint-action", { html: icon(key === "a" ? "pin" : "flag") }), h("b.grow", { text: (key === "a" ? a : b)?.address || label }), html(icon("chevron", "chev")));
  const slots = h("div.stack.gap-3"); const cta = h("button.btn.btn-primary", { text: "Send a package here", onclick: () => { patch({ pickup: a, dropoff: b }); go("/send/what"); } });
  function paint() {
    slots.replaceChildren(mk("From", "a"), mk("To", "b"));
    if (a && b) { const km = distanceKm(a, b), f = deliveryFeeFor(km); out.replaceChildren(km > PRICING.max_delivery_radius_km ? h("p", { text: `${km} km is beyond our ${PRICING.max_delivery_radius_km} km range.` }) : priceRows([[`Delivery (${km} km)`, f, { note: "Movers can bid around this" }], ["Service fee", PRICING.service_fee], ["Typical total", f + PRICING.service_fee, { strong: true }]])); cta.disabled = km > PRICING.max_delivery_radius_km; }
    else { out.replaceChildren(h("p.muted", { text: "Pick two places to see the price." })); cta.disabled = true; }
  }
  paint();
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Price check" }), h("div.content.stack.gap-4", {}, slots, out), h("div.footer-bar", {}, cta));
}
