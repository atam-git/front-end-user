// Address picker used by send flow and checkout. Sources: saved addresses (SenderAddress / ReceiverAddress), recent places, search (GET /search/search-location).
import { h, html, sheet, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { searchPlaces } from "../service.js";
import { HOME_PLACE } from "../mock-data.js";
import { toast as note } from "../ui.js";

const fromSender = (a) => ({ label: a.sender_label, address: a.pickup_address, landmark: a.landmark_address, lat: a.location.latitude, lng: a.location.longitude, name: a.sender_name, phone: a.sender_phone });
const fromReceiver = (a) => ({ label: a.receiver_label, address: a.dropoff_address, landmark: a.landmark_address, lat: a.location.latitude, lng: a.location.longitude, name: a.receiver_name, phone: a.receiver_phone });

export function placePicker({ title = "Choose a place", kind = "sender" } = {}) {
  return new Promise((resolve) => {
    sheet({ title, build: (s) => {
      const s0 = store.get();
      const saved = (kind === "sender" ? s0.senderAddresses.map(fromSender) : s0.receiverAddresses.map(fromReceiver));
      const pick = (d) => { store.update("recentPlaces", (l) => [d, ...(l || []).filter((x) => x.address !== d.address)].slice(0, 5)); resolve(d); s.close(); };
      const q = h("input", { type: "search", placeholder: "Search an address or landmark", "aria-label": "Search", style: { width: "100%", minHeight: "48px", border: "1px solid var(--line)", borderRadius: "16px", padding: "0 14px", fontSize: "16px" } });
      const results = h("div.list");
      const row = (d, ic = "pin") => h("button.list-row", { type: "button", onclick: () => pick(d) }, h("span.lead", { html: icon(ic) }), h("div.grow", {}, h("div.title", { text: d.label || d.address }), h("div.sub", { text: d.label ? d.address : d.landmark || "" })));
      const show = (list, head) => results.replaceChildren(...(list.length ? list.map((d) => row(d, d.label === "Work" ? "box" : d.label ? "home" : "pin")) : [h("div.list-row.no-lead", {}, h("span.muted", { text: "No match. Try a landmark or street name." }))]));
      const here = () => h("button.list-row", { type: "button", onclick: () => { if (store.get().permissions.location !== "granted") { store.update("permissions.location", "granted"); note("Location turned on", { type: "success", ms: 1200 }); } pick({ address: HOME_PLACE.address, landmark: HOME_PLACE.landmark, lat: HOME_PLACE.lat, lng: HOME_PLACE.lng }); } }, h("span.lead.tint-info", { html: icon("nav") }), h("div.grow", {}, h("div.title", { text: "Use my current location" }), h("div.sub", { text: "GPS, demo position in Lekki" })));
      const base = () => { results.replaceChildren(here(), ...saved.map((d) => row(d, d.label === "Work" ? "box" : "home")), ...(s0.recentPlaces || []).filter((r) => !saved.some((a) => a.address === r.address)).map((d) => row(d, "clock"))); };
      base();
      let t; q.addEventListener("input", () => { clearTimeout(t); if (!q.value.trim()) return base(); t = setTimeout(async () => { const r = await searchPlaces(q.value); show(r); }, 300); });
      s.body.append(h("div.stack.gap-3", {}, q, results, h("div.small.muted", { text: "Google Places powers search in the real app." })));
    } }).then(() => resolve(null));
  });
}
export { fromSender, fromReceiver };
