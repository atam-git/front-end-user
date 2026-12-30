import { route, setGuard, start, go, currentPath } from "./router.js";
import * as store from "./store.js";
import "./theme.js";
import { icon } from "./icons.js";
import { h, html, toast } from "./ui.js";
import { demoNet } from "./api.js";
import { enablePullRefresh } from "./pull-refresh.js";
import * as sim from "./sim.js";
import { activeOrders } from "./service.js";

const AUTH_PATHS = ["/welcome", "/signup", "/otp", "/details", "/login", "/forgot", "/reset"];

// Lazy screen loader. A missing module renders a placeholder so the shell keeps working while screens are built.
const screen = (file) => () =>
  import(`./screens/${file}.js`).catch((e) => {
    console.warn("screen failed", file, e);
    return { default: () => h("div.content", {}, h("h2", { text: file }), h("p.muted", { text: "Screen failed to load: " + e.message })) };
  });
const R = (p, f, o) => route(p, screen(f), o);

R("/welcome", "welcome"); R("/signup", "signup"); R("/otp", "otp"); R("/details", "details"); R("/login", "login"); R("/forgot", "forgot"); R("/reset", "reset");

R("/home", "home", { tabs: true });
R("/orders", "orders", { tabs: true });
R("/track", "track", { tabs: true });
R("/account", "account", { tabs: true });

R("/send/where", "send-where"); R("/send/what", "send-what"); R("/send/who", "send-who"); R("/send/price", "send-price"); R("/send/finding/:id", "send-finding");
R("/partners/:type", "partners"); R("/partner/:id", "partner"); R("/cart", "cart"); R("/checkout", "checkout");
R("/pay/:id", "pay"); R("/pay/:id/result", "pay-result");
R("/order/:id", "order"); R("/order/:id/chat", "order-chat"); R("/order/:id/call", "order-call"); R("/order/:id/cancel", "order-cancel");
R("/order/:id/rate", "order-rate"); R("/order/:id/report", "order-report"); R("/order/:id/receipt", "order-receipt"); R("/order/:id/share", "order-share");
R("/account/referral", "referral"); R("/favorites", "favorites"); R("/price-check", "price-check");
R("/account/profile", "profile"); R("/account/addresses", "addresses"); R("/account/addresses/new", "address-new");
R("/account/cards", "cards"); R("/account/cards/new", "card-new"); R("/account/security", "security"); R("/account/settings", "settings"); R("/account/delete", "delete-account");
R("/help", "help"); R("/notifications", "notifications");

setGuard((path) => {
  const s = store.get();
  const p = path.split("?")[0];
  if (p === "/" || p === "") return s.session.loggedIn ? "/home" : "/welcome";
  if (!s.session.loggedIn && !AUTH_PATHS.includes(p)) return s.session.onboarded ? "/login" : "/welcome";
  if (s.session.loggedIn && AUTH_PATHS.includes(p)) return "/home";
  return null;
});

// ---------- Tab bar: Home, Orders, Account. A Track tab joins the middle while an order is live (same idea as the mover Trip tab). ----------
const TABS = [
  { path: "/home", label: "Home", icon: "home" },
  { path: "/orders", label: "Orders", icon: "box" },
  { path: "/account", label: "Account", icon: "user" },
];
const tabbar = document.getElementById("tabbar");
// Set to true to show the Track tab while an order is live. Off for now: the owner wants to see the bar without it.
const SHOW_TRACK_TAB = false;
function paintTabs(path, visible) {
  tabbar.classList.toggle("hidden-tabs", !visible);
  const live = activeOrders().length;
  const unreadChat = Object.values(store.get().chatUnread || {}).reduce((a, b) => a + b, 0);
  const tabs = live && SHOW_TRACK_TAB ? [...TABS.slice(0, 2), { path: "/track", label: "Track", icon: "nav", live }, ...TABS.slice(2)] : TABS;
  tabbar.replaceChildren(...tabs.map((t) =>
    h("a", { href: "#" + t.path, "aria-current": path === t.path ? "page" : null }, html(icon(t.icon)), t.label, t.live ? h("span.badge.live", { "aria-label": t.live + " in progress" }) : null, t.live && unreadChat ? h("span.badge", { text: unreadChat, "aria-label": unreadChat + " new messages" }) : null)
  ));
}
document.getElementById("app").addEventListener("route", (e) => { paintTabs(e.detail.path, e.detail.tabs); paintDemo(); });
store.subscribe(() => paintTabs(currentPath().split("?")[0], !tabbar.classList.contains("hidden-tabs")));

const tick = () => { document.getElementById("clock").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
tick(); setInterval(tick, 30000);

sim.start();

// ---------- Demo panel ----------
const SCEN = [
  ["fresh", "First launch (welcome)"],
  ["new_user", "New customer, nothing yet"],
  ["returning", "Returning customer (backend demo account)"],
  ["no_voucher", "Returning, no voucher"],
];
let activeScn = null;
function paintDemo() {
  const el = document.getElementById("demo");
  const s = store.get();
  const live = activeOrders();
  el.replaceChildren(
    h("h4", { text: "Demo controls" }),
    h("p.muted.small.mb-2", { text: "Data shapes come from sonic-back-end (see DATA-MAP.md). Everything is saved in this browser." }),
    ...SCEN.map(([id, label]) => h("button.scn", { "aria-current": String(activeScn === id), onclick: () => { activeScn = id; store.applyScenario(id); location.hash = ""; go("/", { replace: true }); paintDemo(); }, text: label })),
    h("div.divider"),
    h("h4", { text: "Network" }),
    h("label", {}, h("input", { type: "checkbox", checked: demoNet.offline, onchange: (e) => { demoNet.offline = e.target.checked; paintOffline(); } }), "Simulate offline"),
    h("button.scn", { onclick: () => { demoNet.failNext = true; toast("The next request will fail", { type: "info" }); }, text: "Fail next request" }),
    h("button.scn", { onclick: () => { demoNet.payFail = true; toast("The next payment will be declined", { type: "info" }); }, text: "Decline next payment" }),
    h("div.divider"),
    h("h4", { text: "Orders" }),
    h("label", {}, "Speed ", h("select", { onchange: (e) => store.update("demo.speed", e.target.value) }, h("option", { value: "normal", selected: s.demo.speed === "normal", text: "Normal" }), h("option", { value: "fast", selected: s.demo.speed === "fast", text: "Fast (4x)" }))),
    ...(live.length ? live.slice(0, 4).map((o) => h("button.scn", { onclick: () => { sim.advance({ ...o, payment_status: o.payment_status === "UNPAID" ? o.payment_status : o.payment_status }); }, text: `Advance ${o.order_number} (${o.order_status.toLowerCase()})` })) : [h("p.muted.small", { text: "No live orders. Place one to play it." })]),
    h("button.scn", { onclick: () => sim.moverMessage(), text: "Mover sends a chat message" }),
    ...live.filter((o) => o.order_type === "VENDOR" && ["PENDING", "ACCEPTED", "PREPARING"].includes(o.order_status) && o.payment_status === "PAID").slice(0, 2).map((o) => h("button.scn", { onclick: () => sim.partnerDeclines(o), text: `Business declines ${o.order_number}` })),
    ...live.filter((o) => ["PICKUP", "IN_TRANSIT"].includes(o.order_status) && o.driver_id).slice(0, 1).map((o) => h("button.scn", { onclick: () => sim.moverCancels(o), text: `Mover cancels ${o.order_number}` })),
    ...live.filter((o) => o.order_type === "VENDOR" && !o.is_pickup && o.order_status === "READY").slice(0, 1).flatMap((o) => [h("button.scn", { onclick: () => sim.dispatchFails(o), text: `No mover found for ${o.order_number}` }), h("button.scn", { onclick: () => sim.moverNoShow(o), text: `Business reports mover no-show ${o.order_number}` })]),
    ...live.filter((o) => o.order_type === "VENDOR" && o.order_status === "PENDING" && o.payment_status === "PAID").slice(0, 1).map((o) => h("button.scn", { onclick: () => sim.businessTimeout(o), text: `Business does not answer ${o.order_number} (10 min)` })),
    h("div.divider"),
    h("h4", { text: "Account" }),
    h("button.scn", { onclick: () => { store.update("user.welcome_voucher_used", true); store.update("vouchers", []); toast("Voucher used up", { type: "info" }); }, text: "Use up the welcome voucher" }),
    h("button.scn", { onclick: () => { store.addNotification({ type: "BROADCAST", title: "Order update", message: "Tap to open your latest order.", order_id: store.get().orders[0]?.order_id || null }); toast("Tap to open your latest order.", { type: "info", title: "Order update", onClick: () => store.get().orders[0] && go("/order/" + store.get().orders[0].order_id) }); }, text: "Send a push notification" }),
    h("div.divider"),
    h("button.scn", { onclick: () => { store.reset(); location.hash = "/welcome"; location.reload(); }, text: "Reset everything" })
  );
}
store.subscribe(() => { if (document.activeElement?.tagName !== "SELECT") paintDemo(); });
paintDemo();

start(document.getElementById("app"));
enablePullRefresh(document.getElementById("app"), document.getElementById("phone"), () => {});

document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".btn");
  if (!b || b.disabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = b.getBoundingClientRect(), z = Math.max(r.width, r.height), i = document.createElement("span");
  i.className = "rip";
  i.style.cssText = `width:${z}px;height:${z}px;left:${e.clientX - r.left - z / 2}px;top:${e.clientY - r.top - z / 2}px`;
  b.append(i);
  setTimeout(() => i.remove(), 650);
});

const bar = document.createElement("div");
bar.className = "offline-bar hidden";
bar.setAttribute("role", "status");
bar.style.cssText = "position:absolute;top:var(--safe-top);left:0;right:0;z-index:60";
bar.textContent = "You are offline. We will reconnect automatically.";
document.getElementById("phone").append(bar);
function paintOffline() { const off = demoNet.offline || !navigator.onLine; bar.classList.toggle("hidden", !off); document.getElementById("phone").classList.toggle("is-offline", off); }
window.addEventListener("online", paintOffline); window.addEventListener("offline", paintOffline); paintOffline();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__installPrompt = e; document.dispatchEvent(new Event("installable")); });
addEventListener("appinstalled", () => { window.__installPrompt = null; document.dispatchEvent(new Event("installable")); toast("Installed. Open it from your home screen.", { type: "success", title: "Sonic" }); });
