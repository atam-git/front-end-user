import { h, html, sheet, button } from "../ui.js";
import { icon } from "../icons.js";
import { tabScreen } from "../tab-screen.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { naira, greeting } from "../format.js";
import { BUSINESS_TYPES, PARTNER_LABEL } from "../mock-data.js";
import { activeOrders, voucherInfo } from "../service.js";
import { orderRow } from "../cards.js";

// Send a package, order from a business partner. Live orders live in the Track tab, so they are not repeated here.
export default function (ctx) {
  const dyn = h("div.stack.gap-4"), recent = h("div.stack.gap-2");
  const paint = () => {
    const s = store.get(), live = activeOrders(), v = voucherInfo();
    const past = s.orders.filter((o) => !live.includes(o)).slice(0, 2);
    dyn.replaceChildren(...[
      v.has_voucher ? h("button.voucher-banner", { type: "button", onclick: () => go("/account/offers"), style: { textAlign: "left", width: "100%" } }, html(icon("gift", "ico-lg")),
        h("div.grow", {}, h("b", { text: `${naira(v.remaining)} welcome voucher` }), h("div.small", { text: "Applied for you at checkout. Nothing to enter." })), html(icon("chevron"))) : null
    ].filter(Boolean));
    recent.replaceChildren(...(past.length ? [h("div.section-title", { style: { margin: "0" }, text: "Recent" }), h("div.list", {}, ...past.map(orderRow))] : []));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  // First visit: ask for location (nearby partners, auto-fill pickup) then notifications (order updates). Both can be skipped; Settings lets people change later.
  if (store.get().permissions.location === "prompt" && !store.get().session.askedPermissions) {
    store.update("session.askedPermissions", true);
    setTimeout(() => sheet({ title: "Use your location?", build: (s) => {
      s.body.append(h("div.stack.gap-3", {}, h("div.center", {}, h("span.mv-ava", { style: { width: "72px", height: "72px", margin: "0 auto" }, html: icon("pin", "ico-lg") })), h("p.muted.center", { text: "We show business partners near you and fill in your pickup address. We only use it while the app is open." })));
      s.setFoot(button("Allow location", { onClick: () => { store.update("permissions.location", "granted"); s.close(); setTimeout(askPush, 400); } }), button("Not now", { kind: "btn-ghost", onClick: () => { store.update("permissions.location", "denied"); s.close(); setTimeout(askPush, 400); } }));
    } }), 700);
  }
  function askPush() {
    if (store.get().permissions.notifications !== "prompt") return;
    sheet({ title: "Get order updates?", build: (s) => {
      s.body.append(h("div.stack.gap-3", {}, h("div.center", {}, h("span.mv-ava", { style: { width: "72px", height: "72px", margin: "0 auto" }, html: icon("bell", "ico-lg") })), h("p.muted.center", { text: "We tell you when a business accepts, your mover is close and your order arrives." })));
      s.setFoot(button("Turn on notifications", { onClick: () => { store.update("permissions.notifications", "granted"); s.close(); } }), button("Not now", { kind: "btn-ghost", onClick: () => { store.update("permissions.notifications", "denied"); s.close(); } }));
    } });
  }
  const s = store.get();
  return tabScreen({
    kick: "Lagos", small: greeting() + ",", big: s.user.first_name || "friend",
    body: h("div.stack.gap-4", {},
      h("div.hero-actions", {},
        h("button.big-action.red", { type: "button", onclick: () => go("/send/where") }, h("span.ba-ico", { html: icon("send") }), h("div", {}, h("b", { text: "Send a package" }), h("span.t", { text: "A mover collects and delivers it." })), html(icon("chevron", "chev")))),
      dyn,
      h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: "0" }, text: "Order from a business partner" }),
        h("div.cat-grid", {}, ...BUSINESS_TYPES.map((t) => h("button.cat", { type: "button", style: { "--c": PARTNER_LABEL[t].color }, onclick: () => go("/partners/" + t) }, h("span.ci", {}, h("img", { src: PARTNER_LABEL[t].img, alt: "", loading: "lazy" })), PARTNER_LABEL[t].tile)))),
      recent,
      h("div.list", {}, h("button.list-row", { type: "button", onclick: () => go("/price-check") }, h("span.lead.tint-info", { html: icon("receipt") }), h("div.grow", {}, h("div.title", { text: "Price check" }), h("div.sub", { text: "See what a delivery costs before you book" })), html(icon("chevron", "chev"))))),
  });
}
