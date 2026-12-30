import { h, html, toast, sheet, button, skeletonRows, errorState, statusChip, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import { heroScreen } from "../hero.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira, initials } from "../format.js";
import { getPartner, getMenu, toggleFavorite } from "../service.js";
import { PARTNER_LABEL, PRICING } from "../mock-data.js";
import { stars } from "../cards.js";

export const cartCount = (c) => (c ? c.items.reduce((a, b) => a + b.qty, 0) : 0);
export const cartSubtotal = (c) => (c ? c.items.reduce((a, b) => a + (b.unit_price + b.add_ons.reduce((x, y) => x + y.price, 0)) * b.qty, 0) : 0);

// GET /vendor/browse/:id and /menu. One cart per business partner (the backend order has one vendor_id).
export default function (ctx) {
  const id = ctx.params.id;
  const body = h("div.stack.gap-4", {}, skeletonRows(4));
  const bar = h("div.cart-bar");
  const heroNode = heroScreen({ mood: "red", kick: "…", big: "…", body });
  const paintBar = () => {
    const c = store.get().cart;
    const n = c && c.vendor_id === id ? cartCount(c) : 0;
    bar.replaceChildren(...(n ? [h("button.btn.btn-primary", { type: "button", onclick: () => go("/cart") }, h("span", { text: `View cart · ${n} item${n === 1 ? "" : "s"}` }), h("b", { text: naira(cartSubtotal(c)) }))] : []));
  };
  const add = (p, item) => addSheet(p, item).then(paintBar);
  const load = async () => {
    try {
      const [p, m] = await Promise.all([getPartner(id), getMenu(id)]);
      const lbl = PARTNER_LABEL[p.business_type];
      const root = heroScreen({ mood: "red", kick: lbl.one, small: p.distance_km < 1 ? "under 1 km away," : `${p.distance_km} km away,`, big: p.name,
        sub: p.description,
        body: h("div.stack.gap-4", {},
          h("div.row.gap-3", {}, stars(p.rating), h("span.small.muted", { text: p.rating != null && p.review_count ? `${p.review_count} reviews` : "No reviews yet" }), p.is_open ? statusChip("success", "Open") : statusChip("warning", p.opens_at ? "Opens " + p.opens_at : "Closed"),
            h("button.pc-fav" + (store.get().favorites.includes(p.id) ? ".on" : ""), { style: { marginLeft: "auto" }, "aria-label": "Favourite", html: icon("star"), onclick: async (e) => { const b = e.currentTarget; await toggleFavorite(p.id); b.classList.toggle("on"); } })),
          h("div.stat-grid", {}, h("div.stat", {}, h("b", { text: p.delivery_fee == null ? "Too far" : naira(p.delivery_fee) }), h("span", { text: "Delivery" })), h("div.stat", {}, h("b", { text: naira(p.minimum_order) }), h("span", { text: "Minimum" })), h("div.stat", {}, h("b", { text: (p.preparation_time || 20) + " min" }), h("span", { text: "Prep time" }))),
          p.is_open ? null : h("div.banner.banner-warning", {}, html(icon("clock", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Closed right now" }), `You can look around. Orders open ${p.opens_at || "later"}.`)),
          p.delivery_fee == null ? h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Too far for delivery" }), `We deliver up to ${PRICING.max_delivery_radius_km} km. You can still order for pickup.`)) : null,
          ...m.categories.map((c) => h("section", {}, h("div.section-title", { text: c.name }), ...c.items.map((it) => h("button.menu-item" + (it.in_stock && p.is_open ? "" : ".out"), { type: "button", disabled: !it.in_stock || !p.is_open, onclick: () => add(p, it) },
            h("div.mi-img", { text: initials(it.name) }), h("div.grow", {}, h("b", { text: it.name }), it.description ? h("div.small.muted", { text: it.description }) : null,
              h("div.row.gap-2", { style: { marginTop: "4px" } }, h("b", { text: naira(it.price) }), it.is_vegetarian ? h("span.tag-chip", { text: "Veg" }) : null, it.is_spicy ? h("span.tag-chip.hot", { text: "Spicy" }) : null, it.in_stock ? null : h("span.tag-chip", { text: "Sold out" }))), it.in_stock && p.is_open ? html(icon("plus", "ico-sm")) : null)))),
          h("div", { style: { height: "72px" } })) });
      heroNode.replaceWith(root); root.append(bar); paintBar();
      ctx.onCleanup(store.subscribe(paintBar));
    } catch { heroNode.querySelector(".content").replaceChildren(errorState({ onRetry: () => { load(); } })); }
  };
  load();
  return heroNode;
}

// Add to cart sheet: quantity, add-ons, note (OrderItem.add_ons, special_instructions).
export function addSheet(p, item) {
  return sheet({ title: item.name, build: (s) => {
    let qty = 1; const picked = new Set();
    const note = h("input", { placeholder: "Note for the kitchen (optional)", maxlength: 120, style: { width: "100%", minHeight: "48px", border: "1px solid var(--line)", borderRadius: "16px", padding: "0 14px", fontSize: "16px" } });
    const totalEl = h("b"), qtyEl = h("b", { text: "1" });
    const unit = () => item.price + (item.add_ons || []).filter((a, i) => picked.has(i)).reduce((x, y) => x + y.price, 0);
    const paint = () => { qtyEl.textContent = qty; totalEl.textContent = naira(unit() * qty); };
    s.body.append(h("div.stack.gap-4", {}, item.description ? h("p.muted", { text: item.description }) : null,
      ...(item.add_ons ? [h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: "Add-ons" }), ...item.add_ons.map((a, i) => { const cb = h("input", { type: "checkbox", onchange: () => { cb.checked ? picked.add(i) : picked.delete(i); paint(); } }); return h("label.check-row", {}, cb, h("span.grow", { text: a.name }), h("span.muted", { text: a.price ? "+" + naira(a.price) : "Free" })); })) ] : []), note,
      h("div.row.between", {}, h("b", { text: "Quantity" }), h("div.qty", {}, h("button", { "aria-label": "Less", html: icon("minus", "ico-sm"), onclick: () => { qty = Math.max(1, qty - 1); paint(); } }), qtyEl, h("button", { "aria-label": "More", html: icon("plus", "ico-sm"), onclick: () => { qty = Math.min(20, qty + 1); paint(); } })))));
    paint();
    s.setFoot(button("", { onClick: async () => {
      const cur = store.get().cart;
      if (cur && cur.vendor_id !== p.id && cur.items.length && !(await confirmDialog({ title: "Start a new cart?", message: "Your cart has items from another business. One order can only come from one business.", confirmLabel: "Start new cart", cancelLabel: "Keep old cart" }))) return;
      const line = { item_id: item.id, name: item.name, unit_price: item.price, qty, add_ons: (item.add_ons || []).filter((a, i) => picked.has(i)), note: note.value.trim() || null };
      const next = cur && cur.vendor_id === p.id ? { ...cur, items: [...cur.items, line] } : { vendor_id: p.id, items: [line] };
      store.update("cart", next); s.close(); toast(`${item.name} added`, { type: "success", ms: 1400 });
    } }));
    const f = s.body.parentElement.querySelector(".sheet-foot .btn"); f.replaceChildren(h("span", { text: "Add to cart" }), totalEl); f.style.justifyContent = "space-between";
  } });
}
