import { h, html, pageHeader, field, button, gateButton, toast, pickerSheet, sheet, errorState } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira } from "../format.js";
import { rules, friendly, ApiError } from "../api.js";
import { partnerById, estimateFee, voucherInfo, createVendorOrder } from "../service.js";
import { cartSubtotal } from "./partner.js";
import { priceRows } from "../cards.js";
import { PRICING } from "../mock-data.js";
import { placePicker } from "./_places.js";

// One screen replaces the old summary + receiver + pay-with steps. Delivery or Pickup toggle (OrderType VENDOR, is_pickup).
// The fee is estimated from the partner to the chosen address (POST /order/estimate-delivery-fee); the welcome voucher shows before paying.
export default function (ctx) {
  const c = store.get().cart;
  if (!c || !c.items.length) { setTimeout(() => go("/cart", { replace: true })); return h("div"); }
  const p = partnerById(c.vendor_id), sub = cartSubtotal(c);
  const u = store.get().user;
  const key = (store.get().draft.checkout?.key) || "idem-" + Date.now();
  store.update("draft.checkout", { key });
  let pickup = false, dest = store.get().senderAddresses[0] ? { address: store.get().senderAddresses[0].pickup_address, landmark: store.get().senderAddresses[0].landmark_address, lat: store.get().senderAddresses[0].location.latitude, lng: store.get().senderAddresses[0].location.longitude } : null;
  let fee = null, feeErr = "", loading = false;
  const name = field({ label: "Receiver name", name: "rn", value: `${u.first_name} ${u.last_name}`.trim(), validate: rules.name("Name") });
  const phone = field({ label: "Receiver phone", name: "rp", inputmode: "tel", value: u.phone.replace("+234", "0"), validate: rules.phone });
  const toggle = h("div.tabs-pill"), addr = h("div"), sum = h("div.card"), cta = button("Continue to payment", { onClick: place });
  const estimate = async () => {
    fee = null; feeErr = ""; paint();
    if (pickup || !dest) return paint();
    loading = true; paint();
    try { fee = await estimateFee(p.id, dest); } catch (e) { feeErr = friendly(e); }
    loading = false; paint();
  };
  const v = voucherInfo();
  function paint() {
    toggle.replaceChildren(...[[false, "Delivery"], [true, "Pickup"]].map(([k, l]) => h("button", { "aria-selected": String(pickup === k), text: l, onclick: () => { pickup = k; estimate(); } })));
    addr.replaceChildren(pickup
      ? h("div.card.row.gap-3", {}, h("span.lead.tint-action", { html: icon("store") }), h("div", {}, h("b", { text: "Collect from " + p.name }), h("div.small.muted", { text: p.address }), h("div.small.muted", { text: "No delivery fee. Show your code at the counter." })))
      : h("div.stack.gap-3", {}, h("button.card.row.gap-3", { type: "button", style: { textAlign: "left", width: "100%" }, onclick: async () => { const d = await placePicker({ title: "Deliver to", kind: "sender" }); if (d) { dest = d; estimate(); } } },
          h("span.lead.tint-action", { html: icon("pin") }), h("div.grow", {}, h("b", { text: dest ? dest.address : "Choose an address" }), dest?.landmark ? h("div.small.muted", { text: dest.landmark }) : null), h("span", { class: "muted", html: icon("chevron") })),
        name.el, phone.el));
    const disc = v.has_voucher ? Math.min(v.remaining, sub) : 0;
    const df = pickup ? 0 : fee?.delivery_fee;
    const vat = Math.round(sub * 0.075);
    sum.replaceChildren(...[
      feeErr ? h("div.banner.banner-warning", { style: { marginBottom: "12px" } }, html(icon("info", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Cannot deliver there" }), feeErr, h("div", {}, h("button.btn.btn-sm.btn-secondary", { style: { marginTop: "8px" }, text: "Switch to pickup", onclick: () => { pickup = true; estimate(); } })))) : null,
      loading ? h("div.skel", { style: { height: "96px" } }) : priceRows([["Items", sub], ["Delivery", pickup ? "Free" : df == null ? "—" : df, !pickup && fee ? { note: `${fee.distance_km} km` } : {}], ["Service fee", PRICING.service_fee], ["VAT (7.5%)", vat], disc ? ["Welcome voucher", disc, { minus: true, note: "Applied for you" }] : null,
        ["Total", sub + (df || 0) + PRICING.service_fee + vat - disc, { strong: true }]])].filter(Boolean));
    cta.disabled = loading || (!pickup && (!fee || !dest));
  }
  async function place() {
    if (!pickup && (!name.valid || !phone.valid)) { name.setError(name.valid ? "" : "Enter a name"); phone.setError(rules.phone(phone.value)); return; }
    try {
      const o = await createVendorOrder({ vendor_id: p.id, items: c.items, is_pickup: pickup, receiver_name: name.value, receiver_phone: phone.value, address: dest?.address, landmark: dest?.landmark, dest, delivery_fee: fee?.delivery_fee || 0, distance_km: fee?.distance_km, idempotency_key: key });
      store.set((s) => ({ ...s, cart: null, draft: { ...s.draft, checkout: null } }));
      go("/pay/" + o.order_id, { replace: true });
    } catch (e) { toast(friendly(e), { type: "error" }); }
  }
  paint(); estimate();
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Checkout", subtitle: p.name }),
    h("div.content.stack.gap-4", {}, toggle, addr, sum, h("div.small.muted", { text: pickup ? "" : "Mover brings it to your door. You get a code to hand over." })),
    h("div.footer-bar", {}, cta));
  return root;
}
