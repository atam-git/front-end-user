import { h, html, toast, copyText } from "../ui.js";
import { icon } from "../icons.js";
import { tabScreen } from "../tab-screen.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira, dateShort } from "../format.js";
import { RULES } from "../mock-data.js";

// Vouchers, referral and favourites in one place. Voucher is auto-applied, so no code box is needed.
export default function (ctx) {
  const wrap = h("div.stack.gap-4");
  const paint = () => {
    const s = store.get(), v = s.vouchers.filter((x) => x.remaining > 0);
    const earned = s.referral.history.filter((r) => r.status === "EARNED").length;
    wrap.replaceChildren(
      v.length ? h("div.stack.gap-2", {}, ...v.map((x) => h("div.card.card-tint-action.stack.gap-2", {}, h("div.row.gap-3", {}, h("span.lead", { html: icon("gift", "ico-lg"), style: { color: "var(--red)" } }), h("div.grow", {}, h("b", { text: "Welcome voucher" }), h("div.small.muted", { text: `Expires ${dateShort(x.expires_at)}` })), h("b.big-amount", { style: { fontSize: "var(--fs-22)" }, text: naira(x.remaining) })),
        h("p.small.muted", { text: "Takes money off your items on partner orders, or off the delivery fee on packages. Never the service fee. Applied for you at checkout." }))))
        : h("div.card.stack.gap-1", {}, h("b", { text: "No voucher right now" }), h("div.small.muted", { text: "Invite a friend to earn one." })),
      h("div.card.stack.gap-3", {}, h("div.row.gap-3", {}, h("span.lead.tint-success", { html: icon("share") }), h("div.grow", {}, h("b", { text: "Invite friends, earn " + naira(RULES.referralReward) }), h("div.small.muted", { text: `${earned} friend${earned === 1 ? "" : "s"} joined so far` }))),
        h("button.btn.btn-primary", { text: "Share my code", onclick: () => go("/offers/referral") })),
      h("div.list", {}, h("button.list-row", { type: "button", onclick: () => go("/favorites") }, h("span.lead.tint-action", { html: icon("star") }), h("div.grow", {}, h("div.title", { text: "Favourites" }), h("div.sub", { text: `${s.favorites.length} business partner${s.favorites.length === 1 ? "" : "s"} saved` })), html(icon("chevron", "chev")))));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  return tabScreen({ mood: "deep", kick: "Savings", small: "your", big: "offers", body: wrap });
}
