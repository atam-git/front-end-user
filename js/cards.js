// Shared building blocks used on several screens.
import { h, html, statusChip } from "./ui.js";
import { icon } from "./icons.js";
import { go } from "./router.js";
import { naira, ago, initials } from "./format.js";
import { partnerById, customerStatus, isActive } from "./service.js";
import { MOVERS, PARTNER_LABEL, moverName } from "./mock-data.js";

export const moverOf = (id) => MOVERS.find((m) => m.public_id === id) || null;

export const orderTitle = (o) => (o.order_type === "VENDOR" ? partnerById(o.vendor_id)?.name || "Business partner" : `Package to ${o.receiver?.name || "your receiver"}`);
export const orderSub = (o) => {
  if (o.order_type === "VENDOR") { const n = o.items.reduce((a, b) => a + b.quantity, 0); return `${n} item${n === 1 ? "" : "s"} · ${naira(o.total)}${o.is_pickup ? " · Pickup" : ""}`; }
  return `${o.package?.size || "Package"} · ${naira(o.total)}`;
};
export const orderIcon = (o) => (o.order_type === "VENDOR" ? PARTNER_LABEL[partnerById(o.vendor_id)?.business_type]?.icon || "store" : "box");
const TONE = { ok: "success", warn: "warning", danger: "danger", info: "info" };
export const statusPill = (o) => { const s = customerStatus(o); return statusChip(TONE[s.tone] || "info", s.title.length > 26 ? s.code.replace(/_/g, " ") : s.title); };

// Compact row for lists (Orders tab, Home).
export function orderRow(o) {
  const s = customerStatus(o);
  return h("button.list-row", { type: "button", onclick: () => go("/order/" + o.order_id) },
    h("span.lead.tint-" + (o.order_status === "CANCELLED" ? "danger" : o.order_status === "DELIVERED" ? "success" : "action"), { html: icon(orderIcon(o)) }),
    h("div.grow", { style: { minWidth: 0 } }, h("div.title", { text: orderTitle(o), style: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }), h("div.sub", { text: isActive(o) ? s.title : `${s.title} · ${ago(o.delivered_at || o.created_at)}` }), h("div.sub", { text: orderSub(o) })),
    html(icon("chevron", "chev")));
}

// Big card for an order in progress: one sentence, a progress bar, the ETA.
export function activeCard(o) {
  const s = customerStatus(o);
  const steps = o.order_type === "PACKAGE" ? ["PENDING", "DRIVER_SELECTED", "READY", "PICKUP", "IN_TRANSIT", "DELIVERED"] : o.is_pickup ? ["PENDING", "ACCEPTED", "PREPARING", "READY", "DELIVERED"] : ["PENDING", "ACCEPTED", "PREPARING", "READY", "PICKUP", "IN_TRANSIT", "DELIVERED"];
  const idx = Math.max(0, steps.indexOf(o.order_status));
  const pct = o.payment_status === "UNPAID" ? 8 : Math.round(((idx + 0.4) / steps.length) * 100);
  return h("button.active-card", { type: "button", onclick: () => go("/order/" + o.order_id) },
    h("div.row.between", {}, h("span.ac-kick", { text: orderTitle(o) }), o.eta_minutes && ["PICKUP", "IN_TRANSIT"].includes(o.order_status) ? h("span.ac-eta", { text: o.eta_minutes + " min" }) : h("span.ac-eta", { html: icon("chevron") })),
    h("div.ac-title", { text: s.title }),
    h("div.ac-line", { text: s.line }),
    h("div.bar.ac-bar", {}, h("span", { style: { width: pct + "%" } })));
}

export function moverAvatar(m, size = 44) {
  return h("span.mv-ava", { style: { width: size + "px", height: size + "px", fontSize: size * 0.36 + "px" }, text: m ? initials(moverName(m)) : "?" });
}
export const stars = (n) => h("span.stars", {}, html(icon("star", "ico-sm ico-fill")), " " + (n == null ? "New" : n.toFixed(1)));

// Price table used by cart, checkout, pay, order and receipt. rows: [label, amount, {strong, minus, note}]
export function priceRows(rows) {
  return h("div.price-rows", {}, ...rows.filter(Boolean).map(([label, amt, o = {}]) =>
    h("div.price-row" + (o.strong ? ".strong" : ""), {}, h("span", {}, label, o.note && h("small", { text: o.note })), h("b", { text: typeof amt === "string" ? amt : (o.minus ? "−" : "") + naira(amt) }))));
}

export function partnerCard(p, { onFav } = {}) {
  const lbl = PARTNER_LABEL[p.business_type];
  return h("button.partner-card" + (p.is_open ? "" : ".closed"), { type: "button", onclick: () => go("/partner/" + p.id) },
    h("div.pc-logo", { style: { "--c": lbl.color }, text: initials(p.name) }),
    h("div.grow", { style: { minWidth: 0 } },
      h("div.row.between", {}, h("b.pc-name", { text: p.name }), p.is_open ? null : statusChip("warning", p.opens_at ? "Opens " + p.opens_at : "Closed")),
      h("div.sub", { text: `${lbl.one} · ${p.distance_km < 1 ? "under 1 km" : p.distance_km + " km"}` }),
      h("div.pc-meta", {}, stars(p.rating), p.rating != null && p.review_count ? h("span", { text: `(${p.review_count})` }) : null, h("span", { text: p.delivery_fee == null ? "Too far to deliver" : "Delivery " + naira(p.delivery_fee) }), h("span", { text: "Min " + naira(p.minimum_order) }))),
    onFav ? h("span.pc-fav" + (p.is_favorite ? ".on" : ""), { role: "button", "aria-label": p.is_favorite ? "Remove from favourites" : "Add to favourites", html: icon("star"), onclick: (e) => { e.stopPropagation(); onFav(p); } }) : null);
}
