import { h, html, emptyState, skeletonRows, errorState } from "../ui.js";
import { icon } from "../icons.js";
import { tabScreen } from "../tab-screen.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { getOrders } from "../service.js";
import { activeCard, orderRow } from "../cards.js";

// One list for everything: Active (in progress) and Past (delivered, cancelled). Replaces the old Order and History tabs.
let tab = "active";
export default function (ctx) {
  const body = h("div.stack.gap-4");
  const seg = h("div.tabs-pill", { role: "tablist" });
  let data = null, failed = false;
  const paint = () => {
    seg.replaceChildren(...[["active", "Active"], ["past", "Past"]].map(([k, l]) => h("button", { role: "tab", "aria-selected": String(tab === k), text: l + (data && k === "active" && data.active.length ? ` (${data.active.length})` : ""), onclick: () => { tab = k; paint(); } })));
    if (failed) return body.replaceChildren(errorState({ onRetry: load }));
    if (!data) return body.replaceChildren(skeletonRows(4));
    const list = data[tab];
    body.replaceChildren(list.length
      ? (tab === "active" ? h("div.stack.gap-3", {}, ...list.map(activeCard)) : h("div.list", {}, ...list.map(orderRow)))
      : emptyState({ ic: "box", title: tab === "active" ? "Nothing on its way" : "No past orders yet", text: tab === "active" ? "Orders you place show up here with live status." : "Delivered and cancelled orders are kept here.", action: tab === "active" ? h("button.btn.btn-primary", { text: "Send a package", onclick: () => go("/send/where") }) : null }));
  };
  const load = async () => { failed = false; try { data = await getOrders(); } catch { failed = true; } paint(); };
  paint(); load();
  ctx.onCleanup(store.subscribe(() => { getOrders().then((d) => { data = d; paint(); }).catch(() => {}); }));
  return tabScreen({ kick: "Your deliveries", small: "your", big: "orders", body: h("div.stack.gap-4", {}, seg, body) });
}
