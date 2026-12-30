import { h, html, pageHeader, emptyState, confirmDialog, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";

// One address book instead of two. Backend keeps SenderAddress (pickup) and ReceiverAddress (drop-off) tables; request B9 asks for one read endpoint merging them with a `kind`.
export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const row = (kind, a) => h("div.list-row", {}, h("span.lead", { html: icon(kind === "sender" && a.sender_label === "Work" ? "box" : "pin") }), h("div.grow", {}, h("div.title", { text: (kind === "sender" ? a.sender_label : a.receiver_label) + (kind === "receiver" ? " · " + a.receiver_name : "") }), h("div.sub", { text: kind === "sender" ? a.pickup_address : a.dropoff_address })),
    h("button.icon-btn", { "aria-label": "Delete address", html: icon("trash", "ico-sm"), onclick: async () => { if (await confirmDialog({ title: "Delete this address?", message: "You can add it again later.", confirmLabel: "Delete" })) { store.update(kind === "sender" ? "senderAddresses" : "receiverAddresses", (l) => l.filter((x) => x.id !== a.id)); toast("Address deleted"); } } }));
  const paint = () => { const s = store.get(); root.replaceChildren(pageHeader({ title: "Saved addresses", right: h("button.btn.btn-sm.btn-primary", { text: "Add", onclick: () => go("/account/addresses/new") }) }), h("div.content.stack.gap-4", {},
    s.senderAddresses.length || s.receiverAddresses.length ? h("div.stack.gap-4", {}, s.senderAddresses.length ? h("div", {}, h("div.section-title", { style: { margin: "0 0 8px" }, text: "Pickup places (mine)" }), h("div.list", {}, ...s.senderAddresses.map((a) => row("sender", a)))) : null, s.receiverAddresses.length ? h("div", {}, h("div.section-title", { style: { margin: "0 0 8px" }, text: "People I send to" }), h("div.list", {}, ...s.receiverAddresses.map((a) => row("receiver", a)))) : null) : emptyState({ ic: "pin", title: "No saved addresses", text: "Save the places you use often." }))); };
  paint(); ctx.onCleanup(store.subscribe(paint));
  return root;
}
