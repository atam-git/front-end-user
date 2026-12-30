import { h, html, pageHeader, emptyState, confirmDialog, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";

// Backend: GET /user/cards (first_6digit, last_4digit, issuer, type, expiry, is_default). Cards are tokenised by Flutterwave; the backend keeps no full number.
export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const paint = () => { const l = store.get().cards; root.replaceChildren(pageHeader({ title: "Cards", right: h("button.btn.btn-sm.btn-primary", { text: "Add", onclick: () => go("/account/cards/new") }) }), h("div.content.stack.gap-3", {}, ...(l.length ? l.map((c) => h("div.card.row.gap-3", {}, h("span.lead", { html: icon("wallet") }), h("div.grow", {}, h("b", { text: `${c.type === "MASTERCARD" ? "Mastercard" : c.type === "VISA" ? "Visa" : "Card"} ending ${c.last_4digit}` }), h("div.small.muted", { text: `Expires ${c.expiry}` + (c.is_default ? " · Default" : "") }), c.is_default ? null : h("button", { style: { color: "var(--red)", fontWeight: 700, fontSize: "13px", minHeight: "32px" }, text: "Make default", onclick: () => store.update("cards", (x) => x.map((k) => ({ ...k, is_default: k.id === c.id }))) })), h("button.icon-btn", { "aria-label": "Remove card", html: icon("trash", "ico-sm"), onclick: async () => { if (await confirmDialog({ title: "Remove this card?", message: "You can add it again later.", confirmLabel: "Remove" })) { store.update("cards", (x) => x.filter((k) => k.id !== c.id)); toast("Card removed"); } } }))) : [emptyState({ ic: "wallet", title: "No saved cards", text: "Add one to pay faster. Or pay by bank transfer each time." })]))); };
  paint(); ctx.onCleanup(store.subscribe(paint));
  return root;
}
