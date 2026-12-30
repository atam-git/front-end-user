// Mock API facade. Each function answers with the same shape as the real endpoint it stands for (see DATA-MAP.md).
// Everything runs against the local store, after a simulated delay (api.js `call`), so loading, failure and offline are real states.
import { call, ApiError } from "./api.js";
import * as store from "./store.js";
import { PARTNERS, PRICING, MOVERS, HOME_PLACE, menuFor, deliveryFeeFor, distanceKm, totalsOf, mkItems, RULES, PLACES, moverName } from "./mock-data.js";

const iso = () => new Date().toISOString();
const id4 = () => String(1000 + Math.floor(Math.random() * 9000));
const mover = (pid) => MOVERS.find((m) => m.public_id === pid) || null;
export const partnerById = (id) => PARTNERS.find((p) => p.id === id);

// ---- store hours ----  (getStoreOpenStatus in src/utils/store-hours.ts: is_open, open_status, opens_at)
const openFields = (p) => ({ is_open: p.is_open, open_status: p.is_open ? "open" : "closed", opens_at: p.is_open ? null : p.opens_at });

// ---- GET /vendor/browse ----
export const listPartners = ({ business_type, search, lat = HOME_PLACE.lat, lng = HOME_PLACE.lng } = {}) =>
  call(() => {
    const s = store.get();
    let list = PARTNERS.filter((p) => p.is_accepting_orders);
    if (business_type) list = list.filter((p) => p.business_type === business_type || p.additional_business_types.includes(business_type));
    if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    const vendors = list.map((p) => {
      const km = distanceKm({ lat, lng }, { lat: p.latitude, lng: p.longitude });
      return { id: p.id, name: p.name, business_type: p.business_type, additional_business_types: p.additional_business_types, logo_url: p.logo_url, ...openFields(p), is_favorite: s.favorites.includes(p.id), rating: p.rating, review_count: p.review_count, minimum_order: p.minimum_order, latitude: p.latitude, longitude: p.longitude, distance_km: km, delivery_fee: km > PRICING.max_delivery_radius_km ? null : deliveryFeeFor(km), address: { landmark_address: p.landmark_address }, description: p.description };
    }).sort((a, b) => a.distance_km - b.distance_km);
    return { vendors, total: vendors.length, page: 1, limit: 20 };
  });

// ---- GET /vendor/browse/:id ----
export const getPartner = (id, { lat = HOME_PLACE.lat, lng = HOME_PLACE.lng } = {}) =>
  call(() => {
    const p = partnerById(id);
    if (!p) throw new ApiError("VENDOR_NOT_FOUND", "Business Partner not found");
    const km = distanceKm({ lat, lng }, { lat: p.latitude, lng: p.longitude });
    return { ...p, ...openFields(p), is_favorite: store.get().favorites.includes(p.id), distance_km: km, delivery_fee: km > PRICING.max_delivery_radius_km ? null : deliveryFeeFor(km), category_count: menuFor(p).length, address: { landmark_address: p.landmark_address } };
  });

// ---- GET /vendor/browse/:id/menu ----
export const getMenu = (id) => call(() => { const p = partnerById(id); if (!p) throw new ApiError("VENDOR_NOT_FOUND", "Business Partner not found"); return { categories: menuFor(p) }; });

// ---- favourites (GET/POST/DELETE /user/favorite-vendors) ----
export const toggleFavorite = (id) => call(() => store.update("favorites", (f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])), { ms: 150 });

// ---- voucher info used by estimate and checkout (GET /user/voucher/check) ----
export const voucherInfo = () => {
  const v = store.get().vouchers.find((x) => x.remaining > 0);
  return v ? { has_voucher: true, remaining: v.remaining, expires_at: v.expires_at, applies_to: "items_subtotal", name: v.name } : { has_voucher: false, remaining: 0, expires_at: null, applies_to: "items_subtotal" };
};

// ---- POST /order/estimate-delivery-fee ----
export const estimateFee = (vendor_id, dest) =>
  call(() => {
    const p = partnerById(vendor_id);
    const km = distanceKm({ lat: p.latitude, lng: p.longitude }, { lat: dest.lat, lng: dest.lng });
    if (km > PRICING.max_delivery_radius_km) throw new ApiError("DELIVERY_RADIUS_EXCEEDED", `This business partner is ${km} km away. We deliver up to ${PRICING.max_delivery_radius_km} km. You can still pick up.`, { distance_km: km });
    return { vendor_id, vendor_name: p.name, distance_km: km, delivery_fee: deliveryFeeFor(km), service_fee: PRICING.service_fee, within_radius: true, voucher: voucherInfo() };
  }, { ms: 650 });

// ---- POST /order/create-vendor-order ----
export const createVendorOrder = ({ vendor_id, items, is_pickup, receiver_name, receiver_phone, address, landmark, dest, delivery_fee, distance_km, idempotency_key }) =>
  call(() => {
    const s = store.get();
    const dupe = s.orders.find((o) => o.idempotency_key && o.idempotency_key === idempotency_key);
    if (dupe) return dupe; // x-idempotency-key: same key, same order
    const n = s.orders.length + 1 + Math.floor(Math.random() * 90);
    const order = {
      id: 900000 + n, order_id: "order-" + Date.now(), order_number: "SNC-" + (20000 + n), order_type: "VENDOR", order_status: "PENDING", dispatch_status: "IDLE", payment_status: "UNPAID", is_pickup: !!is_pickup,
      delivery_address: is_pickup ? "Pickup at " + partnerById(vendor_id).address : address, landmark: landmark || null, drop: dest || null, vendor_id, driver_id: null, items: items.map((x, i) => ({ id: "oi-" + i, name: x.name, quantity: x.qty, unit_price: x.unit_price, total_price: x.unit_price * x.qty, add_ons: x.add_ons || null, special_instructions: x.note || null })),
      delivery_fee: is_pickup ? 0 : delivery_fee, service_fee: PRICING.service_fee, discount: 0, created_at: iso(), accepted_at: null, preparing_at: null, ready_at: null, picked_up_at: null, delivered_at: null, is_reviewed: false, cancel_by: null, cancel_reason: null,
      verification_code: String(1000 + Math.floor(Math.random() * 9000)), prep_time_minutes: 20, distance_km: is_pickup ? null : distance_km, receiver: { name: receiver_name, phone: receiver_phone }, idempotency_key, proof_delivery: null, refund_amount: null, eta_minutes: null, next_at: null,
    };
    Object.assign(order, totalsOf(order));
    // The welcome voucher applies to the items subtotal on partner orders (never to delivery or service fee).
    const v = s.vouchers.find((x) => x.remaining > 0);
    if (v) { order.voucher_applied = Math.min(v.remaining, order.subtotal); order.discount = order.voucher_applied; order.total = order.subtotal + order.delivery_fee + order.service_fee + order.vat - order.discount; }
    order.amount_paid = 0;
    store.set((st) => ({ ...st, orders: [order, ...st.orders] }));
    return order;
  }, { ms: 800 });

// ---- POST /user/payment (card) ----
export const pay = (order_id, { method = "card", card_id = null, fail = false } = {}) =>
  call(() => {
    if (fail) throw new ApiError("PAYMENT_FAILED", "Your bank declined the payment. No money was taken.");
    const o = store.orderById(order_id);
    const card = store.get().cards.find((c) => c.id === card_id);
    const label = method === "transfer" ? "Bank transfer" : card ? `${card.type === "MASTERCARD" ? "Mastercard" : "Card"} ending ${card.last_4digit}` : "New card";
    const v = store.get().vouchers.find((x) => x.remaining > 0);
    const used = o.order_type === "VENDOR" ? o.voucher_applied || 0 : Math.min(v?.remaining || 0, o.delivery_fee);
    if (o.order_type === "PACKAGE" && used) store.patchOrder(order_id, { discount: used, voucher_applied: used, total: o.delivery_fee + o.service_fee - used });
    if (used && v) store.update("vouchers", (list) => list.map((x) => (x.id === v.id ? { ...x, remaining: Math.max(0, x.remaining - used) } : x)));
    const fresh = store.orderById(order_id);
    const patch = { payment_status: "PAID", paid_at: iso(), amount_paid: fresh.total, payment_method: label, next_at: Date.now() + 5000 };
    if (o.order_type === "PACKAGE") Object.assign(patch, { order_status: "READY", dispatch_status: "ASSIGNED", eta_minutes: 14, next_at: Date.now() + 6000 });
    store.patchOrder(order_id, patch);
    store.addNotification({ type: "BROADCAST", title: "Payment received", message: `We received your payment for order ${o.order_number}.`, order_id });
    return { order_id, payment_status: "paid", amount: fresh.total, method: label };
  }, { ms: 1400 });

// ---- GET /order  (groups PENDING, IN_TRANSIT, DELIVERED; cancelled are in history only) ----
const isLive = (o) => !["DELIVERED", "CANCELLED", "DRIVER_CANCELLED", "REJECTED"].includes(o.order_status);
export const isActive = isLive;
export const activeOrders = () => store.get().orders.filter(isLive);
export const pricingOf = (o) => ({ subtotal: o.subtotal, delivery_fee: o.delivery_fee, service_fee: o.service_fee, vat: o.vat, discount: o.discount, total: o.total, amount_paid: o.amount_paid });

export const getOrders = () => call(() => {
  const all = store.get().orders;
  return { active: all.filter(isLive), past: all.filter((o) => !isLive(o)) };
}, { ms: 350 });

// ---- timeline (copies getOrderTrack labels from src/demo/demo-handlers.ts) ----
export function timelineOf(o) {
  const t = (status, ts, label) => ({ status, timestamp: ts, label });
  if (o.order_type === "PACKAGE") {
    return [t("pending", o.created_at, "Order placed"), t("driver_selected", o.selected_at || null, "Mover chosen"), t("paid", o.paid_at || null, "Payment confirmed"), t("pickup", o.picked_up_at, "Mover picked up your package"), t("in_transit", o.in_transit_at || null, "On the way"), t("delivered", o.delivered_at, "Delivered")];
  }
  const base = [t("pending", o.created_at, "Order placed"), t("paid", o.paid_at || (o.payment_status === "PAID" ? o.created_at : null), "Payment confirmed"), t("accepted", o.accepted_at, "Business Partner accepted"), t("preparing", o.preparing_at, "Preparing your order")];
  return o.is_pickup ? [...base, t("ready", o.ready_at, "Ready for collection"), t("delivered", o.delivered_at, "Collected")] : [...base, t("ready", o.ready_at, "Ready for pickup"), t("pickup", o.picked_up_at, "Mover picking up"), t("delivered", o.delivered_at, "Delivered")];
}

// RejectionReason enum in the backend: out_of_stock, too_busy, closed, other, timeout (the order is auto-rejected after 10 minutes without an answer, or 60 minutes without being ready).
export const REJECTION_TEXT = { out_of_stock: "An item was out of stock.", too_busy: "The business is too busy right now.", closed: "The business has closed.", timeout: "The business did not answer in time.", other: "The business could not take it." };

// One customer vocabulary for both order types (backend request B4 asks the server to return this).
export function customerStatus(o) {
  const m = mover(o.driver_id);
  const who = m ? m.first_name : "Your mover";
  const biz = o.vendor_id ? partnerById(o.vendor_id)?.name || "the business" : "the pickup point";
  if (o.order_status === "CANCELLED" || o.order_status === "REJECTED" || o.order_status === "DRIVER_CANCELLED") return { code: "cancelled", tone: "danger", title: o.order_status === "REJECTED" ? "The business could not take this order" : "Order cancelled", line: (o.order_status === "REJECTED" ? (REJECTION_TEXT[o.rejection_reason] || "") + " " : "") + (o.refund_amount ? (o.payment_status === "REFUNDED" ? `₦${o.refund_amount.toLocaleString()} was refunded to your card.` : `₦${o.refund_amount.toLocaleString()} is on its way back to you.`) : o.cancel_reason || "") };
  if (o.order_status === "DELIVERED") return { code: "delivered", tone: "ok", title: o.is_pickup ? "Collected" : "Delivered", line: o.is_pickup ? "Enjoy your order." : "Your order has arrived. Enjoy." };
  if (o.order_type === "PACKAGE") {
    if (o.order_status === "PENDING") return { code: "finding", tone: "info", title: "Finding a mover", line: "Movers near the pickup are looking at your request." };
    if (o.order_status === "DRIVER_SELECTED" || o.order_status === "IN_PAYMENT") return { code: "pay", tone: "warn", title: "Pay to confirm", line: "Your mover is waiting for your payment." };
    if (o.order_status === "READY" || o.order_status === "CONFIRMED") return { code: "assigned", tone: "info", title: `${who} is heading to pickup`, line: "Have the package ready. They will call if they cannot find you." };
    if (o.order_status === "PICKUP") return { code: "pickup", tone: "info", title: `${who} has your package`, line: "On the way to the drop-off shortly." };
    return { code: "on_the_way", tone: "info", title: `${who} is on the way`, line: o.eta_minutes ? `Arriving in about ${o.eta_minutes} min.` : "Almost there." };
  }
  if (o.payment_status === "UNPAID") return { code: "pay", tone: "warn", title: "Waiting for payment", line: "Pay to send your order to the business." };
  switch (o.order_status) {
    case "PENDING": return { code: "waiting_partner", tone: "info", title: "Waiting for the business", line: "They usually accept within a few minutes. If they do not answer in 10 minutes, you are refunded automatically." };
    case "ACCEPTED": return { code: "accepted", tone: "info", title: "Order accepted", line: "The business is getting started." };
    case "PREPARING": return { code: "preparing", tone: "info", title: "Preparing your order", line: `About ${o.prep_time_minutes || 20} min.` };
    case "READY":
      if (o.is_pickup) return { code: "ready_pickup", tone: "ok", title: "Ready for collection", line: "Show your code at the counter." };
      if (o.dispatch_status === "FAILED") return { code: "no_mover", tone: "warn", title: "No mover yet", line: "We could not find a mover nearby. The business is trying again. You can cancel for a refund if you prefer." };
      if (o.driver_id) return { code: "mover_to_business", tone: "info", title: `${who} is heading to ${biz}`, line: "They will collect your order, then bring it to you." };
      return { code: "ready", tone: "info", title: "Finding a mover", line: o.dispatch_attempts > 3 ? "Taking longer than usual. We are searching a wider area." : "Movers near the business are being asked." };
    case "PICKUP": return o.vendor_confirmed_pickup_at ? { code: "pickup", tone: "info", title: `${who} has your order`, line: "Leaving the business now." } : { code: "at_business", tone: "info", title: `${who} is at ${biz}`, line: "Waiting for the business to hand your order over." };
    default: return { code: "on_the_way", tone: "info", title: `${who} is on the way`, line: o.eta_minutes ? `Arriving in about ${o.eta_minutes} min.` : "Almost there." };
  }
}

// ---- GET /user/order-track/:id  (adds package orders, which the real endpoint does not cover: backend request B4) ----
export const track = (order_id) => call(() => {
  const o = store.orderById(order_id);
  if (!o) throw new ApiError("ORDER_NOT_FOUND", "Order not found");
  const p = o.vendor_id ? partnerById(o.vendor_id) : null;
  const m = mover(o.driver_id);
  return {
    ...o, vendor: p ? { id: p.id, name: p.name, phone: p.phone, logo_url: p.logo_url, address: p.address, location: { lat: p.latitude, lng: p.longitude } } : null,
    driver: m ? { id: m.public_id, name: moverName(m), phone: m.phone, picture: null, vehicle: m.vehicle, rating: m.rating } : null,
    items_count: o.items.reduce((a, b) => a + b.quantity, 0), pricing: pricingOf(o), timeline: timelineOf(o), status: customerStatus(o),
  };
}, { ms: 300 });

export const getBids = (order_id) => store.get().bids[order_id] || [];

// ---- Package orders: POST /order/create-order, bids from Firestore orderRequest/{id} ----
export const createPackageOrder = (draft) =>
  call(() => {
    const s = store.get();
    const n = s.orders.length + 1 + Math.floor(Math.random() * 90);
    const order = {
      id: 900000 + n, order_id: "order-" + Date.now(), order_number: "SNC-" + (20000 + n), order_type: "PACKAGE", order_status: "PENDING", dispatch_status: "SEARCHING", payment_status: "UNPAID", is_pickup: false,
      delivery_address: draft.dropoff.address, landmark: draft.dropoff.landmark || null, drop: { lat: draft.dropoff.lat, lng: draft.dropoff.lng }, pick: { lat: draft.pickup.lat, lng: draft.pickup.lng }, vendor_id: null, driver_id: null, items: [],
      package: { category: draft.category, size: draft.size, description: draft.description, is_asuranced: !!draft.insurance, offer_price: draft.fare, photo: !!draft.photo }, sender: { name: draft.sender_name, phone: draft.sender_phone, address: draft.pickup.address }, receiver: { name: draft.receiver_name, phone: draft.receiver_phone, address: draft.dropoff.address },
      subtotal: 0, vat: 0, delivery_fee: draft.fare, service_fee: PRICING.service_fee, discount: 0, total: draft.fare + PRICING.service_fee, amount_paid: 0, created_at: iso(), is_reviewed: false, cancel_by: null, cancel_reason: null, verification_code: null, distance_km: draft.distance_km, eta_minutes: null, next_at: null,
    };
    store.set((st) => ({ ...st, orders: [order, ...st.orders], bids: { ...st.bids, [order.order_id]: [] } }));
    return order;
  }, { ms: 900 });

// Movers answer over time. Backend: Firestore bid states waiting, found, selected, missed, declined; a counter-offer is `found` with an `offer`.
export function startBidding(order_id) {
  const o = store.orderById(order_id);
  const plan = [[3500, 0, 0], [7000, 1, 1], [11000, 2, 0], [16000, 3, 1]]; // [ms, mover index, 1 = counter-offer]
  const timers = plan.map(([ms, mi, counter]) => setTimeout(() => {
    const cur = store.orderById(order_id);
    if (!cur || cur.order_status !== "PENDING") return;
    const m = MOVERS[mi], base = cur.package.offer_price;
    const offer = counter ? Math.round((base * 1.15) / 100) * 100 : null;
    store.update("bids." + order_id, (list = []) => [...list, { driver_id: m.public_id, state: "found", offer, price: offer || base, eta: 4 + mi * 3, distance_km: 0.8 + mi * 1.1 }]);
  }, ms));
  return () => timers.forEach(clearTimeout);
}
export const raiseFare = (order_id, fare) => call(() => { store.patchOrder(order_id, (o) => ({ delivery_fee: fare, total: fare + o.service_fee, package: { ...o.package, offer_price: fare } })); store.update("bids." + order_id, []); }, { ms: 500 });
export const selectBid = (order_id, driver_id) => call(() => {
  const bid = (store.get().bids[order_id] || []).find((b) => b.driver_id === driver_id);
  store.patchOrder(order_id, (o) => ({ order_status: "DRIVER_SELECTED", driver_id, delivery_fee: bid.price, total: bid.price + o.service_fee, selected_at: iso(), eta_minutes: bid.eta }));
  store.update("bids." + order_id, (l) => l.map((b) => (b.driver_id === driver_id ? { ...b, state: "selected" } : { ...b, state: "missed" })));
}, { ms: 700 });
export const declineBid = (order_id, driver_id) => call(() => store.update("bids." + order_id, (l) => l.map((b) => (b.driver_id === driver_id ? { ...b, state: "declined" } : b))), { ms: 250 });

// ---- Cancel: what it costs, then PUT /order/cancel or /cancel-vendor-order ----
// Rule from the current app: 30% fee after 5 minutes of mover acceptance. Business-partner orders cancel free while PENDING (backend request B8 asks the server to return this).
export function cancelQuote(o) {
  if (o.order_status === "DELIVERED") return { allowed: false, fee: 0, note: "This order is already delivered." };
  const paid = o.payment_status === "PAID";
  if (o.order_type === "PACKAGE") {
    if (!paid) return { allowed: true, fee: 0, refund: 0, note: "No payment has been taken, so cancelling is free." };
    const mins = o.selected_at ? (Date.now() - new Date(o.selected_at)) / 60000 : 0;
    const late = mins >= RULES.cancelFreeMinutes || ["PICKUP", "IN_TRANSIT"].includes(o.order_status);
    const fee = late ? Math.round(o.delivery_fee * RULES.cancelFeePercent / 100) : 0;
    return { allowed: true, fee, refund: o.amount_paid - fee, note: late ? `A ${RULES.cancelFeePercent}% fee applies after ${RULES.cancelFreeMinutes} minutes with a mover.` : `Free until ${RULES.cancelFreeMinutes} minutes after a mover is assigned.` };
  }
  if (!paid) return { allowed: true, fee: 0, refund: 0, note: "No payment has been taken, so cancelling is free." };
  if (["PENDING"].includes(o.order_status)) return { allowed: true, fee: 0, refund: o.amount_paid, note: "Free while the business has not accepted. You get a full refund." };
  if (o.order_status === "READY" && o.dispatch_status === "FAILED") return { allowed: true, fee: 0, refund: o.amount_paid, note: "No mover could be found. You get a full refund. (Needs backend request B23: today a user cannot cancel once an order is ready.)" };
  if (["ACCEPTED", "PREPARING"].includes(o.order_status)) return { allowed: false, fee: 0, refund: 0, note: "The business has started your order. Contact them or report a problem if something is wrong." };
  return { allowed: false, fee: 0, refund: 0, note: "This order is already on its way." };
}
export const cancelOrder = (order_id, reason) => call(() => {
  const o = store.orderById(order_id), q = cancelQuote(o);
  if (!q.allowed) throw new ApiError("CANCEL_NOT_ALLOWED", q.note);
  store.patchOrder(order_id, { order_status: "CANCELLED", cancel_by: "USER", cancel_reason: reason, payment_status: o.payment_status === "PAID" ? "REFUND_PENDING" : o.payment_status, refund_amount: q.refund || null, next_at: Date.now() + 8000 });
  store.addNotification({ type: "BROADCAST", title: "Order cancelled", message: `Your order ${o.order_number} was cancelled.${q.refund ? " Your refund is on its way." : ""}`, order_id });
  return q;
}, { ms: 900 });

// ---- POST /order/review (driver and vendor ratings) ----
export const review = (order_id, body) => call(() => { store.patchOrder(order_id, { is_reviewed: true, review: body }); store.set((s) => ({ ...s })); }, { ms: 700 });

// ---- Notifications ----
export const markAllRead = () => call(() => store.update("notifications", (l) => l.map((n) => ({ ...n, is_read: true }))), { ms: 200 });

// ---- Search places (GET /search/search-location) ----
export const searchPlaces = (q) => call(() => PLACES.filter((p) => !q || (p.address + " " + p.landmark).toLowerCase().includes(q.toLowerCase())).slice(0, 6), { ms: 350 });

// ---- Suggested fare for a package (backend request B1: not built yet). Same formula as partner delivery, as a starting point. ----
export const suggestFare = (km) => ({ suggested: Math.round(deliveryFeeFor(km) / 100) * 100, min: Math.round(deliveryFeeFor(km) * 0.7 / 100) * 100, max: Math.round(deliveryFeeFor(km) * 1.6 / 100) * 100, km });

// ---- POST /order/refund-request (exists in the backend, not used by the current app) ----
// After delivery, items subtotal only. Over REFUND_REVIEW_LIMIT, or from a user with a high refund rate, an admin reviews it first.
export const REFUND_REASONS = [
  ["missing_item", "An item is missing", "box"], ["wrong_item", "Wrong item", "repeat"], ["spoiled_or_cold", "Spoiled or cold", "alert"],
  ["allergic_reaction", "Allergic reaction", "shield"], ["safety_issue", "Safety issue", "shield"], ["not_delivered", "Never arrived", "clock"], ["other", "Something else", "help"],
];
export const REFUND_REVIEW_LIMIT = 5000;
export const requestRefund = (order_id, { reason, items, details, photo }) => call(() => {
  const o = store.orderById(order_id);
  if (!o) throw new ApiError("ORDER_NOT_FOUND", "Order not found");
  if (o.order_status !== "DELIVERED") throw new ApiError("NOT_DELIVERED", "You can ask for a refund after the order is delivered.");
  if (["REFUND_PENDING", "REFUNDED"].includes(o.payment_status)) throw new ApiError("ALREADY_REFUNDED", `A refund has already been ${o.payment_status === "REFUNDED" ? "processed" : "submitted"} for this order.`);
  const picked = reason === "not_delivered" ? o.items.map((i) => ({ item_id: i.id, quantity: i.quantity })) : items;
  if (!picked.length) throw new ApiError("NO_ITEMS", "Choose at least one item.");
  const amount = picked.reduce((a, p) => { const it = o.items.find((i) => i.id === p.item_id); return a + (it ? it.unit_price * Math.min(p.quantity || 1, it.quantity) : 0); }, 0);
  const review = amount > REFUND_REVIEW_LIMIT;
  const request = { reason, details: details || null, photo: !!photo, items: picked, amount, review, created_at: iso() };
  store.patchOrder(order_id, { refund_request: request, payment_status: "REFUND_PENDING", refund_amount: amount, next_at: Date.now() + (review ? 15000 : 7000) * (store.get().demo?.speed === "fast" ? 0.25 : 1) });
  store.update("tickets", (t) => [{ id: "t-" + Date.now(), order_id, kind: "Refund: " + (REFUND_REASONS.find((r) => r[0] === reason)?.[1] || "Other"), note: details, status: review ? "IN_REVIEW" : "OPEN", created_at: iso() }, ...t]);
  store.addNotification({ type: "BROADCAST", title: review ? "Refund under review" : "Refund requested", message: review ? `Your refund of ₦${amount.toLocaleString()} for ${o.order_number} is being checked by our team, usually within 24 hours.` : `We are refunding ₦${amount.toLocaleString()} for ${o.order_number}.`, order_id });
  return request;
}, { ms: 1000 });
