import { h, html, pageHeader, emptyState } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { ago } from "../format.js";
import { go } from "../router.js";
import { markAllRead } from "../service.js";

// Backend: GET /user/notifications. Tap opens the related order (order_id). Types: ORDER_UPDATE, PAYMENT, BROADCAST, REFERRAL.
const IC = { ORDER_UPDATE: "box", PAYMENT: "wallet", BROADCAST: "bell", REFERRAL: "gift" };
export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const paint = () => {
    const list = store.get().notifications;
    root.replaceChildren(pageHeader({ title: "Notifications", right: list.some((n) => !n.is_read) ? h("button.btn.btn-ghost.btn-sm", { text: "Mark all read", onclick: () => markAllRead() }) : null }),
      list.length ? h("div.content", {}, h("div.list", {}, ...list.map((n) => h("button.list-row", { type: "button", onclick: () => { store.update("notifications", (l) => l.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))); if (n.order_id) go("/order/" + n.order_id); else if (n.type === "REFERRAL") go("/offers/referral"); } },
        h("span.lead" + (n.is_read ? "" : ".tint-action"), { html: icon(IC[n.type] || "bell") }), h("div.grow", {}, h("div.title", { text: n.title }), h("div.sub", { text: n.message }), h("div.sub", { text: ago(n.created_at) })), n.is_read ? null : h("span.dot-live.on", { "aria-label": "Unread" }))))) : emptyState({ ic: "bell", title: "You are all caught up", text: "Order updates and offers appear here." }));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  return root;
}
