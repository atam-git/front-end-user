import { h, html } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { sendLayout, draft, patch } from "./_send.js";
import { placePicker, fromSender } from "./_places.js";
import { mapSvg, routePath } from "../map.js";
import { toXY, distanceKm, PRICING } from "../mock-data.js";

// Step 1. Pickup defaults to your home address, so most sends start with one tap on Drop-off.
export default function (ctx) {
  const s = store.get();
  if (!draft().pickup && s.senderAddresses[0]) { const a = fromSender(s.senderAddresses[0]); patch({ pickup: a, sender_name: a.name, sender_phone: a.phone }); }
  const map = h("div.order-map", { style: { height: "170px" } }), rows = h("div.stack.gap-3"), err = h("div.error.hidden"), cta = h("button.btn.btn-primary", { text: "Continue", onclick: () => { const d = draft(); if (!d.pickup || !d.dropoff) return; if (d.distance_km > PRICING.max_delivery_radius_km) return; go("/send/what"); } });
  const slot = (label, key, ic, kind) => { const d = draft()[key]; return h("button.card.row.gap-3", { type: "button", style: { textAlign: "left", width: "100%" }, onclick: async () => { const r = await placePicker({ title: label, kind }); if (r) { patch({ [key]: r, ...(key === "pickup" && r.name ? { sender_name: r.name, sender_phone: r.phone } : {}), ...(key === "dropoff" && r.name ? { receiver_name: r.name, receiver_phone: r.phone } : {}) }); paint(); } } },
    h("span.lead" + (key === "pickup" ? ".tint-action" : ".tint-danger"), { html: icon(ic) }), h("div.grow", { style: { minWidth: 0 } }, h("div.small.muted", { text: label }), h("b", { text: d ? d.address : kind === "sender" ? "Where from?" : "Where to?", style: { color: d ? "var(--ink)" : "var(--muted)" } }), d?.landmark ? h("div.small.muted", { text: d.landmark }) : null), html(icon("chevron", "chev"))); };
  function paint() {
    const d = draft();
    rows.replaceChildren(slot("Pickup", "pickup", "pin", "sender"), slot("Drop-off", "dropoff", "flag", "receiver"));
    if (d.pickup && d.dropoff) {
      const km = distanceKm(d.pickup, d.dropoff); patch({ distance_km: km });
      const a = toXY(d.pickup), b = toXY(d.dropoff);
      map.innerHTML = mapSvg({ pins: [{ ...a, color: "#2f6fed", label: "Pickup" }, { ...b, color: "#ED1B24", label: "Drop-off" }], route: routePath(a, b) });
      map.append(h("span.om-chip", { text: `${km} km` }));
      err.classList.toggle("hidden", km <= PRICING.max_delivery_radius_km);
      err.textContent = `That is ${km} km. We deliver up to ${PRICING.max_delivery_radius_km} km. Choose a closer drop-off.`;
      cta.disabled = km > PRICING.max_delivery_radius_km;
    } else { map.replaceChildren(h("div", { style: { display: "grid", placeItems: "center", height: "100%", color: "var(--muted)" }, text: "Pick both places to see the route" })); cta.disabled = true; }
  }
  paint();
  return sendLayout("where", { small: "send a package,", big: "where to?", sub: "Pickup and drop-off.", body: h("div.stack.gap-4", {}, rows, map, err), footer: cta });
}
