import { h, field, button, gateButton, toast, pageHeader } from "../ui.js";
import * as store from "../store.js";
import { rules, call } from "../api.js";
import { placePicker } from "./_places.js";
import { icon } from "../icons.js";

// POST /user/sender-address or /user/receiver-address. Label enum: Home / Work / Other.
export default function () {
  let kind = "sender", label = "Home", place = null;
  const seg = h("div.tabs-pill"), lbl = h("div.hscroll"), where = h("button.card.row.gap-3", { type: "button", style: { textAlign: "left", width: "100%" }, onclick: async () => { const r = await placePicker({ title: "Find the address", kind: "x" }); if (r) { place = r; paint(); } } });
  const nm = field({ label: "Name", name: "nm", validate: rules.name("Name") }), ph = field({ label: "Phone", name: "ph", inputmode: "tel", validate: rules.phone });
  const person = h("div.stack.gap-3", {}, nm.el, ph.el);
  const save = button("Save address", { onClick: async () => { await call(() => {}); const id = Date.now(); const loc = { latitude: place.lat, longitude: place.lng };
    kind === "sender" ? store.update("senderAddresses", (l) => [...l, { id, public_id: "s" + id, sender_label: label, sender_name: nm.value || "Me", sender_phone: ph.value, pickup_address: place.address, landmark_address: place.landmark, location: loc }]) : store.update("receiverAddresses", (l) => [...l, { id, public_id: "r" + id, receiver_label: label, receiver_name: nm.value, receiver_phone: ph.value, dropoff_address: place.address, landmark_address: place.landmark, location: loc }]);
    toast("Address saved", { type: "success" }); history.back(); } });
  const paint = () => {
    seg.replaceChildren(...[["sender", "A place I send from"], ["receiver", "Someone I send to"]].map(([k, l]) => h("button", { "aria-selected": String(kind === k), text: l, onclick: () => { kind = k; paint(); } })));
    lbl.replaceChildren(...["Home", "Work", "Other"].map((l) => h("button.pill", { type: "button", "aria-pressed": String(label === l), text: l, onclick: () => { label = l; paint(); } })));
    where.replaceChildren(h("span.lead.tint-action", { html: icon("pin") }), h("div.grow", {}, h("b", { text: place ? place.address : "Search an address" }), place?.landmark ? h("div.small.muted", { text: place.landmark }) : null));
    person.style.display = kind === "receiver" ? "" : "none";
    save.disabled = !place || (kind === "receiver" && !(nm.valid && ph.valid)); save.gate = null;
  };
  document.addEventListener("input", () => paint());
  paint();
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "New address" }), h("div.content.stack.gap-4", {}, seg, lbl, where, person), h("div.footer-bar", {}, save));
}
