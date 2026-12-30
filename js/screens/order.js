import { h, html, toast, skeletonRows, errorState, copyText, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import { heroScreen } from "../hero.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira, timeShort, dateShort, ago } from "../format.js";
import { track, timelineOf, customerStatus, partnerById, isActive } from "../service.js";
import { MOVERS, moverName, toXY, HOME_PLACE } from "../mock-data.js";
import { mapSvg, routePath } from "../map.js";
import { moverAvatar, stars, priceRows, orderTitle } from "../cards.js";

const MOOD = { ok: "deep", info: "red", warn: "ink", danger: "ink" };

// One order screen for package and partner orders: what is happening, where, who has it, and what to do next.
export default function (ctx) {
  const id = ctx.params.id;
  const host = h("div.stack", { "data-mood": "red", style: { flex: 1, minHeight: 0, position: "relative" } }, heroScreen({ mood: "red", kick: "Order", big: "…", body: skeletonRows(4) }));
  const build = () => {
    const o = store.orderById(id);
    if (!o) return h("div.stack", { style: { flex: 1 } }, errorState({ text: "We could not find this order.", onRetry: () => go("/orders") }));
    const st = customerStatus(o), live = isActive(o), pkg = o.order_type === "PACKAGE";
    const m = MOVERS.find((x) => x.public_id === o.driver_id), p = o.vendor_id ? partnerById(o.vendor_id) : null;
    const body = [], unread = store.get().chatUnread?.[id] || 0;

    if (o.refund_request) { const rq = o.refund_request, done = o.payment_status === "REFUNDED"; body.push(h("div.card.stack.gap-1", { class: done ? "card-tint-success" : "card-tint-info" }, h("b", { text: done ? `Refund of ${naira(rq.amount)} sent` : rq.review ? `Refund of ${naira(rq.amount)} under review` : `Refund of ${naira(rq.amount)} on its way` }), h("div.small", { text: done ? "It goes back to the card you paid with. Banks can take a few days to show it." : rq.review ? "Our team checks claims over ₦5,000, usually within 24 hours. We will message you." : "Usually within minutes." }))); }
    if (o.order_status === "DELIVERED" && !o.is_reviewed) body.push(h("button.card.card-tint-action.row.gap-3", { type: "button", style: { textAlign: "left", width: "100%" }, onclick: () => go(`/order/${id}/rate`) }, html(icon("star", "ico-lg")), h("div.grow", {}, h("b", { text: "How was it?" }), h("div.small", { text: "Rate your mover" + (p ? " and " + p.name : "") + ". Takes 10 seconds." })), html(icon("chevron"))));
    if (o.payment_status === "UNPAID" && live && !(pkg && o.order_status === "PENDING")) body.push(h("div.card.card-tint-warning.row.gap-3", {}, html(icon("wallet", "ico-lg")), h("div.grow", {}, h("b", { text: "Payment needed" }), h("div.small", { text: "Your order is held until you pay." })), h("button.btn.btn-primary.btn-sm", { text: "Pay " + naira(o.total), onclick: () => go("/pay/" + o.order_id) })));
    if (pkg && o.order_status === "PENDING") body.push(h("button.btn.btn-primary", { text: "See mover offers", onclick: () => go("/send/finding/" + o.order_id) }));

    // map with the mover moving along the route
    if (live && !o.is_pickup && o.drop && ["READY", "PICKUP", "IN_TRANSIT", "DRIVER_SELECTED"].includes(o.order_status)) {
      const a = toXY(p ? { lat: p.latitude, lng: p.longitude } : o.pick || HOME_PLACE), b = toXY(o.drop);
      const prog = { DRIVER_SELECTED: 0, READY: 0.05, PICKUP: 0.12, IN_TRANSIT: 0.3 + 0.5 * (1 - Math.min(1, (o.eta_minutes || 10) / 15)) }[o.order_status] ?? 0;
      const me = { x: a.x + (b.x - a.x) * prog, y: a.y + (b.y - a.y) * prog };
      body.push(h("div.order-map", { html: mapSvg({ pins: [{ ...a, color: "#2f6fed", label: p ? "Pickup" : "From" }, { ...b, color: "#ED1B24", label: "You" }], route: routePath(a, b), me }) }, o.eta_minutes && ["PICKUP", "IN_TRANSIT", "READY"].includes(o.order_status) ? h("span.om-chip", { text: `${o.eta_minutes} min away` }) : null));
    }

    // handover code: give it to the mover (delivery) or show at the counter (pickup)
    if (live && o.verification_code && (o.is_pickup ? ["READY", "CONFIRMED"].includes(o.order_status) : o.driver_id && ["READY", "PICKUP", "IN_TRANSIT"].includes(o.order_status))) body.push(h("div.handover", {}, h("b", { text: o.is_pickup ? "Show this code at the counter" : "Give this code to your mover" }), h("div.code-box", {}, ...String(o.verification_code).split("").map((c) => h("span", { text: c }))), h("small", { text: o.is_pickup ? "So the business knows it is you." : "Only when the order is in your hands." }), pkg && o.receiver ? h("button.btn.btn-sm", { type: "button", style: { background: "rgba(255,255,255,.14)", color: "#fff" }, text: `Send the code to ${o.receiver.name.split(" ")[0]}`, onclick: () => toast(`Code sent to ${o.receiver.name} by SMS (demo). Needs backend request B24.`) }) : null));

    // people
    const people = [];
    if (m) people.push(h("div.person", {}, moverAvatar(m, 48), h("div", {}, h("b", { text: moverName(m) }), h("div.row.gap-2.small.muted", {}, stars(m.rating), h("span", { text: `${m.vehicle.color} ${m.vehicle.type} · ${m.vehicle.plate_number}` }))), live ? h("div.actions", {}, h("button.icon-btn", { "aria-label": unread ? `Chat, ${unread} new` : "Chat with mover", style: { background: "var(--field)", position: "relative" }, html: icon("chat"), onclick: () => go(`/order/${id}/chat`) }, unread ? h("span.badge", { text: unread, style: { position: "absolute", top: "-4px", right: "-4px" } }) : null), h("button.icon-btn", { "aria-label": "Call mover", style: { background: "var(--field)" }, html: icon("phone"), onclick: () => go(`/order/${id}/call`) })) : null));
    if (p) people.push(h("div.person", {}, h("span.pc-logo", { style: { width: "48px", height: "48px" }, text: p.name.split(" ").map((w) => w[0]).slice(0, 2).join("") }), h("div", {}, h("b", { text: p.name }), h("div.small.muted", { text: p.address })), h("div.actions", {}, h("button.icon-btn", { "aria-label": "Call business partner", style: { background: "var(--field)" }, html: icon("phone"), onclick: () => toast("Calling " + p.name + " (demo)") }))));
    if (people.length) body.push(h("div.card.people", {}, ...people));

    // timeline
    const tl = timelineOf(o), lastDone = tl.map((t) => !!t.timestamp).lastIndexOf(true);
    body.push(h("div.card", {}, h("b", { text: "Progress" }), h("ul.tl", { style: { marginTop: "14px" } }, ...tl.map((t, i) => h("li", { class: t.timestamp ? "d" : i === lastDone + 1 && live ? "a" : "" }, h("span.n", { html: t.timestamp ? icon("check") : "" }), h("div", {}, h("div", { style: { fontWeight: t.timestamp ? 700 : 500, color: t.timestamp ? "var(--ink)" : "var(--muted)" }, text: t.label }), t.timestamp ? h("div.small.muted", { text: timeShort(t.timestamp) }) : null))))));

    // proof of delivery (backend request B17)
    if (o.order_status === "DELIVERED" && !o.is_pickup) body.push(h("div.card.stack.gap-2", {}, h("b", { text: "Proof of delivery" }), h("div.proof", {}, html(icon("image", "ico-lg")), h("span.small", { style: { position: "absolute", left: "12px", bottom: "10px", fontWeight: 700 }, text: "Handed over " + timeShort(o.delivered_at) })), h("div.small.muted", { text: "Code confirmed by the receiver. Photo proof needs a backend change (B17)." })));

    // details
    const addr = h("div.stack.gap-1", {}, pkg ? h("div.row.between", {}, h("span.muted", { text: "From" }), h("span", { style: { textAlign: "right" }, text: o.sender?.address })) : null, h("div.row.between", {}, h("span.muted", { text: o.is_pickup ? "Collect from" : "To" }), h("span", { style: { textAlign: "right", maxWidth: "70%" }, text: o.delivery_address })), o.receiver ? h("div.row.between", {}, h("span.muted", { text: "Receiver" }), h("span", { text: `${o.receiver.name} · ${o.receiver.phone}` })) : null);
    const items = pkg ? h("div", {}, h("b", { text: o.package.size }), ` · ${o.package.category}`, h("div.small.muted", { text: o.package.description }), o.package.is_asuranced ? h("div.small", { text: "Insured" }) : null) : h("div.stack.gap-1", {}, ...o.items.map((i) => h("div.row.between", {}, h("span", { text: `${i.quantity} × ${i.name}` }), h("span.muted", { text: naira(i.total_price) }))));
    body.push(h("div.card.stack.gap-3", {}, h("b", { text: "Order " + o.order_number }), items, h("div.divider"), addr, h("div.divider"), priceRows([!pkg ? ["Items", o.subtotal] : null, ["Delivery", o.is_pickup ? "Free" : o.delivery_fee], ["Service fee", o.service_fee], o.vat ? ["VAT", o.vat] : null, o.discount ? ["Welcome voucher", o.discount, { minus: true }] : null, ["Total", o.total, { strong: true }]]), o.payment_method ? h("div.small.muted", { text: `Paid with ${o.payment_method}` }) : null));

    // actions
    const act = (ic, t, sub, fn, tint = "") => h("button.list-row", { type: "button", onclick: fn }, h("span.lead" + tint, { html: icon(ic) }), h("div.grow", {}, h("div.title", { text: t }), sub && h("div.sub", { text: sub })), html(icon("chevron", "chev")));
    const acts = [];
    if (o.is_pickup && live && p) acts.push(act("nav", "Directions to " + p.name, p.address, () => toast("Opens your maps app (demo)")));
    if (live && (o.payment_status !== "UNPAID" || pkg)) acts.push(act("share", "Share tracking", "Send a live link to the receiver", () => go(`/order/${id}/share`)));
    if (o.order_status === "DELIVERED" && !o.is_reviewed) acts.push(act("star", "Rate this delivery", pkg ? "Your mover" : "Your mover and " + p?.name, () => go(`/order/${id}/rate`), ".tint-action"));
    if (o.order_status === "DELIVERED" || o.payment_status === "PAID" || o.payment_status === "REFUNDED") acts.push(act("receipt", "Receipt", "Download or share", () => go(`/order/${id}/receipt`)));
    if (!pkg && !live && p) acts.push(act("repeat", "Order again", `Same items from ${p.name}`, () => { store.update("cart", { vendor_id: p.id, items: o.items.map((i) => ({ item_id: i.id, name: i.name, unit_price: i.unit_price, qty: i.quantity, add_ons: [], note: null })) }); go("/cart"); }));
    if (pkg && !live) acts.push(act("repeat", "Send again", "Same route and details", () => { store.update("draft.send", { pickup: { address: o.sender?.address, lat: o.pick?.lat, lng: o.pick?.lng }, dropoff: { address: o.delivery_address, lat: o.drop?.lat, lng: o.drop?.lng }, category: o.package.category, description: o.package.description, sender_name: o.sender?.name, sender_phone: o.sender?.phone, receiver_name: o.receiver?.name, receiver_phone: o.receiver?.phone }); go("/send/where"); }));
    if (!live && (store.get().chat?.[id] || []).length) acts.push(act("chat", "Messages", "Chat with your mover (closed)", () => go(`/order/${id}/chat`)));
    acts.push(act("flag", "Report a problem", o.order_type === "VENDOR" && o.order_status === "DELIVERED" && !o.refund_request ? "Missing item, wrong item, cold, other" : "Late, rude mover, wrong charge", () => go(`/order/${id}/report`)));
    if (live) acts.push(act("close", "Cancel order", "See what it costs first", () => go(`/order/${id}/cancel`), ".tint-danger"));
    body.push(h("div.list", {}, ...acts));
    return heroScreen({ mood: MOOD[st.tone] || "red", kick: pkg ? "Package" : p?.name || "Order", small: st.code === "delivered" ? "" : o.order_number, big: st.title, sub: st.line, body: h("div.stack.gap-4", {}, ...body) });
  };
  let t = null;
  const paint = () => { const n = build(); host.replaceChildren(n); const md = n.dataset?.mood; if (md) { host.dataset.mood = md; host.closest(".screen")?.setAttribute("data-mood", md); } };
  (async () => { try { await track(id); } catch { host.replaceChildren(errorState({ text: "We could not load this order.", onRetry: () => location.reload() })); return; } paint(); ctx.onCleanup(store.subscribe(() => { clearTimeout(t); t = setTimeout(() => { const sc = host.querySelector(".content"); const y = sc?.scrollTop || 0; paint(); const n = host.querySelector(".content"); if (n) n.scrollTop = y; }, 80); })); })();
  return host;
}
