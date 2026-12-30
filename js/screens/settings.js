import { h, html, pageHeader, toast, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { getPreference, setPreference, onChange } from "../theme.js";

// Theme (light / dark / system) is new: the current app is light only. Notification toggles need backend request B21.
export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  function installRow() {
    if (standalone()) return h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: "Installed" }), h("div.sub", { text: "You are using Sonic as an app." })), html(icon("shieldcheck", "ico-sm")));
    const can = !!window.__installPrompt;
    return h("button.list-row.no-lead", { onclick: async () => { const ev = window.__installPrompt; if (!ev) return toast("In your browser menu choose Add to Home screen (Install app).", { type: "info", title: "Install Sonic", ms: 5000 }); ev.prompt(); await ev.userChoice; window.__installPrompt = null; paint(); } }, h("div.grow", {}, h("div.title", { text: "Install Sonic" }), h("div.sub", { text: can ? "Add it to your home screen. Opens full screen, works offline." : "Use your browser menu: Add to Home screen." })), html(icon("download", "ico-sm")));
  }
  const paint = () => { const s = store.get().settings;
    const sw = (key, title, sub) => h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: title }), h("div.sub", { text: sub })), h("button.switch", { role: "switch", "aria-checked": String(s[key]), "aria-label": title, onclick: () => store.update("settings." + key, !s[key]) }));
    root.replaceChildren(pageHeader({ title: "Settings" }), h("div.content.stack.gap-4", {},
      h("div.section-title", { style: { margin: 0 }, text: "Appearance" }), h("div.list", {}, h("div.list-row.no-lead", { style: { flexDirection: "column", alignItems: "stretch", gap: "10px" } }, h("div.title", { text: "Theme" }), h("div.segmented", { role: "tablist" }, ...[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, l]) => h("button", { role: "tab", "aria-selected": String(getPreference() === v), text: l, onclick: () => setPreference(v) }))))),
      h("div.section-title", { style: { margin: 0 }, text: "Notifications" }), h("div.list", {}, sw("push_orders", "Order updates", "Accepted, on the way, delivered"), sw("push_offers", "Offers and vouchers", "Savings you can use"), sw("push_news", "News", "New features and areas")),
      h("div.section-title", { style: { margin: 0 }, text: "Permissions" }), h("div.list", {}, ...[["location", "Location", "Nearby partners and pickup address"], ["notifications", "Notifications", "Order updates"]].map(([k, t, sub]) => { const on = store.get().permissions[k] === "granted"; return h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: t }), h("div.sub", { text: sub })), h("button.switch", { role: "switch", "aria-checked": String(on), "aria-label": t, onclick: () => { store.update("permissions." + k, on ? "denied" : "granted"); toast(on ? t + " off. Change it in your phone settings too." : t + " on", { type: "info" }); } })); })),
      h("div.section-title", { style: { margin: 0 }, text: "App" }), h("div.list", {}, installRow()),
      h("div.section-title", { style: { margin: 0 }, text: "Account" }), h("div.list", {}, h("button.list-row.no-lead", { onclick: () => go("/account/delete") }, h("div.grow", {}, h("div.title", { style: { color: "var(--danger)" }, text: "Delete account" }))), h("button.list-row.no-lead", { onclick: async () => { if (await confirmDialog({ title: "Reset the demo?", message: "All data in this prototype goes back to the start.", confirmLabel: "Reset" })) { store.reset(); go("/welcome", { replace: true }); } } }, h("div.grow", {}, h("div.title", { text: "Reset prototype data" }), h("div.sub", { text: "Prototype only" })))))); };
  paint(); ctx.onCleanup(store.subscribe(paint)); ctx.onCleanup(onChange(paint)); document.addEventListener("installable", paint); ctx.onCleanup(() => document.removeEventListener("installable", paint));
  return root;
}
