import { h, html, pageHeader, toast, copyText } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { MOVERS, moverName } from "../mock-data.js";

// Recommended addition N1 / backend B15: a signed, read-only tracking link for the receiver. Replaces the removed Track page on the website.
export default function (ctx) {
  const o = store.orderById(ctx.params.id), link = `https://sonicmega.com/t/${(o.order_id || "").slice(-8)}x9k2`;
  const msg = `${store.get().user.first_name} sent you something with Sonic Mega Logistics. Follow it live: ${link}`;
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Share tracking" }),
    h("div.content.stack.gap-4", {}, h("div.card.card-tint-action.stack.gap-2", {}, h("div.small.muted", { text: "Receiver sees" }), h("b", { text: "Live map, mover name, arrival time" }), h("div.small.muted", { text: "No login needed. The link stops working after delivery. They never see prices or your address book." })),
      h("div.card.stack.gap-2", {}, h("div.small.muted", { text: "Link" }), h("b", { style: { wordBreak: "break-all" }, text: link }), h("div.row.gap-2", {}, h("button.btn.btn-secondary.btn-sm", { style: { flex: 1 }, text: "Copy link", onclick: async () => { await copyText(link); toast("Link copied", { type: "success" }); } }), h("button.btn.btn-primary.btn-sm", { style: { flex: 1 }, text: "Share", onclick: () => toast("WhatsApp / SMS share sheet opens here (demo)") }))),
      h("div.card", {}, h("div.small.muted", { text: "Message preview" }), h("p", { text: msg })),
      h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Needs a backend change" }), "B15: a public, read-only tracking endpoint. The old website Track page was removed because it had none."))));
}
