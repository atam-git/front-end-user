import { h } from "../ui.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { emptyState } from "../ui.js";
import { activeOrders } from "../service.js";
import { activeCard } from "../cards.js";
import { tabScreen } from "../tab-screen.js";
import orderScreen from "./order.js";

// Track tab, shown only while an order is live. One live order opens its full screen right here. Several show a short list.
export default async function (ctx) {
  const host = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  let shown = null; // "one:<id>" or "list"
  const paint = async () => {
    const live = activeOrders();
    const key = live.length === 1 ? "one:" + live[0].order_id : live.length ? "list" : "none";
    if (key === shown && key !== "list") return;
    shown = key;
    if (key.startsWith("one:")) {
      const n = await orderScreen({ ...ctx, params: { id: live[0].order_id }, onCleanup: ctx.onCleanup.bind(ctx) });
      host.replaceChildren(n); host.dataset.mood = n.dataset.mood || "red";
    } else if (key === "list") {
      const n = tabScreen({ kick: `${live.length} on the way`, small: "your", big: "deliveries", body: h("div.stack.gap-3", {}, ...live.map(activeCard)) });
      host.replaceChildren(n); host.dataset.mood = "red";
    } else {
      host.replaceChildren(tabScreen({ kick: "All delivered", small: "nothing to", big: "track", body: emptyState({ ic: "box", title: "No orders in progress", text: "Your past orders are in the Orders tab.", action: h("button.btn.btn-primary", { text: "Go to Orders", onclick: () => go("/orders", { replace: true }) }) }) }));
    }
    host.closest(".screen")?.setAttribute("data-mood", host.dataset.mood || "red");
  };
  await paint();
  host.dataset.mood = host.dataset.mood || "red";
  ctx.onCleanup(store.subscribe(paint));
  return host;
}
