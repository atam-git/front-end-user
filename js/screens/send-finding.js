import { h, html, toast, confirmDialog, dialog } from "../ui.js";
import { icon } from "../icons.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { naira } from "../format.js";
import { heroScreen } from "../hero.js";
import { startBidding, getBids, raiseFare, selectBid, declineBid, cancelOrder, cancelQuote } from "../service.js";
import { MOVERS, moverName } from "../mock-data.js";
import { moverAvatar, stars } from "../cards.js";
import { clearDraft } from "./_send.js";
import { friendly } from "../api.js";

// Step 5. Movers near the pickup answer with their price and arrival time (Firestore bids). Pick one, then pay.
export default function (ctx) {
  const id = ctx.params.id;
  const o0 = store.orderById(id);
  if (!o0) { setTimeout(() => go("/orders", { replace: true })); return h("div"); }
  const stop = startBidding(id);
  ctx.onCleanup(stop);
  const list = h("div.stack.gap-3"), top = h("div");
  const paint = () => {
    const o = store.orderById(id); if (!o) return;
    const bids = getBids(id).filter((b) => b.state === "found" || b.state === "selected");
    top.replaceChildren(...[bids.length ? h("div.small.muted", { text: `${bids.length} mover${bids.length === 1 ? "" : "s"} answered. Pick one.` }) : h("div.search-anim", {}, h("i"), h("i"), h("i"), h("span.core", { html: icon("bike", "ico-lg") })), bids.length ? null : h("p.center.muted", { text: Date.now() - new Date(o.created_at) > 20000 ? "No offers yet. Raising your offer usually helps." : "Movers near your pickup are looking at your offer…" })].filter(Boolean));
    list.replaceChildren(...bids.map((b) => { const m = MOVERS.find((x) => x.public_id === b.driver_id);
      return h("div.offer-card", {}, h("div.row.gap-3", {}, moverAvatar(m, 48), h("div.grow", {}, h("b", { text: moverName(m) }), h("div.row.gap-2.small.muted", {}, stars(m.rating), h("span", { text: `${m.trips} trips` }), h("span", { text: m.vehicle.type }))), h("div", { style: { textAlign: "right" } }, h("b.big-amount", { style: { fontSize: "var(--fs-22)" }, text: naira(b.price) }), b.offer ? h("div.small", { style: { color: "var(--red)", fontWeight: 700 }, text: "Counter-offer" }) : null)),
        h("div.small.muted", { text: `${b.eta} min to pickup · ${b.distance_km.toFixed(1)} km away` }),
        h("div.row.gap-2", {}, h("button.btn.btn-secondary.btn-sm", { style: { flex: 1 }, text: "Decline", onclick: () => declineBid(id, b.driver_id) }), h("button.btn.btn-primary.btn-sm", { style: { flex: 2 }, text: b.offer ? `Accept ${naira(b.price)}` : "Choose", onclick: async (e) => { e.currentTarget.classList.add("loading"); try { await selectBid(id, b.driver_id); clearDraft(); go("/pay/" + id, { replace: true }); } catch (x) { toast(friendly(x), { type: "error" }); } } }))); }));
  };
  paint();
  const tick = setInterval(paint, 5000); ctx.onCleanup(() => clearInterval(tick));
  ctx.onCleanup(store.subscribe(paint));
  const raise = async () => { const o = store.orderById(id); await raiseFare(id, o.package.offer_price + 200); toast(`Offer raised to ${naira(o.package.offer_price + 200)}`, { type: "success" }); };
  const cancel = async () => {
    const o = store.orderById(id), q = cancelQuote(o);
    if (await confirmDialog({ title: "Stop looking?", message: q.note, confirmLabel: "Cancel request", cancelLabel: "Keep looking" })) { await cancelOrder(id, "Changed my mind"); clearDraft(); go("/home", { replace: true }); }
  };
  return heroScreen({ mood: "deep", kick: "Step 4 of 4", small: "finding a", big: "mover", sub: "Offers appear here as movers reply.", onBack: () => go("/home", { replace: true }),
    body: h("div.stack.gap-4", {}, top, list, h("div.row.gap-2", {}, h("button.btn.btn-secondary", { style: { flex: 1 }, text: "Raise offer by ₦200", onclick: raise }), h("button.btn.btn-ghost", { style: { flex: 1 }, text: "Cancel", onclick: cancel }))) });
}
