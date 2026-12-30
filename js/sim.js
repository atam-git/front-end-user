// Plays the backend and the people on the other side: partners accept and prepare, movers pick up and deliver.
// Real app: Firestore updates and FCM pushes (types listed in VOUCHER_FRONTEND_GUIDE.md). Here a timer moves each paid order along.
import * as store from "./store.js";
import { toast } from "./ui.js";
import { go, currentPath } from "./router.js";
import { partnerById } from "./service.js";
import { MOVERS } from "./mock-data.js";

const speed = () => (store.get().demo?.speed === "fast" ? 0.25 : 1);
const next = (ms) => Date.now() + ms * speed();
const code = () => String(1000 + Math.floor(Math.random() * 9000));

const push = (o, title, message) => {
  store.addNotification({ type: "BROADCAST", title, message, order_id: o.order_id });
  toast(message, { type: "info", title, onClick: () => go("/order/" + o.order_id) });
};
const pickMover = (o) => o.driver_id || MOVERS[Math.floor(Math.random() * 3)].public_id;
const firstName = (id) => MOVERS.find((m) => m.public_id === id)?.first_name || "Your mover";
const biz = (o) => partnerById(o.vendor_id)?.name || "The business";

// Advance one order by one step. `force` is the demo panel button.
export function advance(o) {
  const now = new Date().toISOString();
  const t = { next_at: null };
  if (["CANCELLED", "REJECTED", "DELIVERED"].includes(o.order_status) && o.payment_status === "REFUND_PENDING") { store.patchOrder(o.order_id, { payment_status: "REFUNDED", next_at: null }); push(o, "Refund sent", `Your refund for ${o.order_number} has been sent to your bank.`); return; }
  if (o.payment_status !== "PAID") return;
  if (o.order_type === "VENDOR") {
    switch (o.order_status) {
      case "PENDING": store.patchOrder(o.order_id, { order_status: "ACCEPTED", accepted_at: now, next_at: next(6000) }); push(o, "Order accepted", `${biz(o)} accepted order ${o.order_number}.`); break;
      case "ACCEPTED": store.patchOrder(o.order_id, { order_status: "PREPARING", preparing_at: now, next_at: next(9000) }); push(o, "Your order is being prepared", `${biz(o)} is preparing ${o.order_number}.`); break;
      case "PREPARING": {
        const patch = { order_status: "READY", ready_at: now, verification_code: o.verification_code || code(), next_at: o.is_pickup ? next(30000) : next(7000), dispatch_status: o.is_pickup ? "IDLE" : "SEARCHING", dispatch_attempts: 1 };
        store.patchOrder(o.order_id, patch);
        push(o, o.is_pickup ? "Ready for collection" : "Your order is ready", o.is_pickup ? `Order ${o.order_number} is ready. Show your code at the counter.` : `Order ${o.order_number} is ready. A mover is on the way to collect it.`);
        break;
      }
      case "READY":
        if (o.is_pickup) { store.patchOrder(o.order_id, { order_status: "DELIVERED", delivered_at: now, next_at: null }); push(o, "Collected", `Order ${o.order_number} was collected. Enjoy!`); }
        else if (o.dispatch_status === "FAILED") { store.patchOrder(o.order_id, { dispatch_status: "SEARCHING", dispatch_attempts: 1, next_at: next(6000) }); }
        else if (!o.driver_id) { const d = pickMover(o); store.patchOrder(o.order_id, { driver_id: d, dispatch_status: "ASSIGNED", eta_minutes: Math.max(8, Math.round((o.distance_km || 4) * 3.2)), next_at: next(6000) }); push(o, "A mover is on the way", `${firstName(d)} is heading to ${biz(o)} to collect order ${o.order_number}.`); }
        else { store.patchOrder(o.order_id, { order_status: "PICKUP", next_at: next(5000) }); push(o, "Your mover arrived at the business", `${firstName(o.driver_id)} is at ${biz(o)}.`); }
        break;
      case "PICKUP":
        if (!o.vendor_confirmed_pickup_at) { store.patchOrder(o.order_id, { vendor_confirmed_pickup_at: now, picked_up_at: now, next_at: next(4000) }); push(o, "Order handed to your mover", `${biz(o)} gave order ${o.order_number} to ${firstName(o.driver_id)}.`); }
        else { store.patchOrder(o.order_id, { order_status: "IN_TRANSIT", next_at: next(20000) }); push(o, "Your order is on the way", `${firstName(o.driver_id)} is on the way to you.`); setTimeout(() => moverMessage("I have your order and I am on my way. Please keep your phone close.", store.orderById(o.order_id)), 2500); }
        break;
      case "IN_TRANSIT": store.patchOrder(o.order_id, { order_status: "DELIVERED", delivered_at: now, eta_minutes: 0, next_at: null, proof_delivery: "photo" }); push(o, "Order delivered", `Your order ${o.order_number} has been delivered. Enjoy!`); break;
    }
  } else {
    switch (o.order_status) {
      case "READY": store.patchOrder(o.order_id, { order_status: "PICKUP", picked_up_at: now, verification_code: o.verification_code || code(), next_at: next(7000) }); push(o, "Your mover has your package", `${firstName(o.driver_id)} picked up your package. Your delivery code is ready.`); break;
      case "PICKUP": store.patchOrder(o.order_id, { order_status: "IN_TRANSIT", in_transit_at: now, next_at: next(22000) }); push(o, "Your package is on the way", `${firstName(o.driver_id)} is heading to ${o.receiver?.name || "the drop-off"}.`); break;
      case "IN_TRANSIT": store.patchOrder(o.order_id, { order_status: "DELIVERED", delivered_at: now, eta_minutes: 0, next_at: null, proof_delivery: "photo" }); push(o, "Package delivered", `Your package ${o.order_number} was delivered.`); break;
    }
  }
}

export function start() {
  setInterval(() => {
    const s = store.get();
    s.orders.forEach((o) => {
      if (o.next_at && Date.now() >= o.next_at) advance(o);
      else if (o.eta_minutes > 1 && ["PICKUP", "IN_TRANSIT"].includes(o.order_status) && !o._etaTick) {
        // ETA falls as the mover moves
      }
    });
  }, 1000);
  // ETA ticks every 20 seconds of demo time for movers on the way
  setInterval(() => store.get().orders.forEach((o) => { if (["PICKUP", "IN_TRANSIT"].includes(o.order_status) && o.eta_minutes > 1) store.patchOrder(o.order_id, { eta_minutes: o.eta_minutes - 1 }); }), 12000);
}

// Mover to customer chat message. Real app: Firestore message plus an FCM push (backend POST /driver/chat). Opening the chat clears the unread count.
const MOVER_LINES = ["I have arrived at the pickup point.", "I am outside. Please come and get it.", "I cannot find the gate. Can you call me?", "I am about 5 minutes away."];
export function moverMessage(text, order) {
  const o = order || store.get().orders.find((x) => x.driver_id && !["DELIVERED", "CANCELLED"].includes(x.order_status));
  if (!o) return toast("Place an order and wait for a mover first", { type: "info" });
  const pool = ["PICKUP", "READY"].includes(o.order_status) ? MOVER_LINES.slice(0, 1) : MOVER_LINES.slice(1);
  text = text || pool[Math.floor(Math.random() * pool.length)];
  store.update("chat." + o.order_id, (l) => [...(l || []), { id: "m" + Date.now(), from: "them", text, at: new Date().toISOString(), status: "sent" }]);
  if (currentPath().startsWith(`/order/${o.order_id}/chat`)) return;
  store.update("chatUnread." + o.order_id, (n) => (n || 0) + 1);
  toast(text, { type: "info", title: firstName(o.driver_id), ms: 5000, onClick: () => go(`/order/${o.order_id}/chat`) });
}

// Things that go wrong, so every state of the order screen can be seen. Real app: backend order status changes plus FCM push.
export function partnerDeclines(o) {
  store.patchOrder(o.order_id, { order_status: "REJECTED", cancel_by: "VENDOR", rejection_reason: "out_of_stock", cancel_reason: "Out of stock", payment_status: "REFUND_PENDING", refund_amount: o.amount_paid || o.total, next_at: next(8000) });
  push(o, "Order declined", `${biz(o)} could not take order ${o.order_number}. Your refund is on its way.`);
}
export function moverCancels(o) {
  store.patchOrder(o.order_id, { order_status: "READY", driver_id: null, dispatch_status: "SEARCHING", eta_minutes: null, picked_up_at: null, next_at: next(7000) });
  push(o, "Your mover cancelled", "We are finding you another mover. You do not need to do anything.");
}

// More ways it can go wrong. Backend: vendor-order-timeout.job.ts, retry-dispatch, driver-no-show.
export function dispatchFails(o) {
  store.patchOrder(o.order_id, { dispatch_status: "FAILED", driver_id: null, next_at: next(30000) });
  push(o, "No mover found yet", "We could not find a mover nearby. The business is trying again.");
}
export function businessTimeout(o) {
  store.patchOrder(o.order_id, { order_status: "REJECTED", cancel_by: "VENDOR", rejection_reason: "timeout", cancel_reason: "Timeout", payment_status: "REFUND_PENDING", refund_amount: o.amount_paid || o.total, next_at: next(8000) });
  push(o, "Order not accepted", `${biz(o)} did not answer in time. Your refund is on its way.`);
}
export function moverNoShow(o) {
  store.patchOrder(o.order_id, { order_status: "READY", driver_id: null, dispatch_status: "SEARCHING", eta_minutes: null, picked_up_at: null, vendor_confirmed_pickup_at: null, next_at: next(7000) });
  push(o, "Your mover did not show up", `${biz(o)} reported it. We are finding you another mover.`);
}
