import { h, html, pageHeader, toast, copyText } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { naira, dateShort } from "../format.js";
import { RULES } from "../mock-data.js";

// Backend: GET /user/referral. Code, history (status EARNED / PENDING). Reward is credited when the friend completes a first order.
export default function (ctx) {
  const r = store.get().referral, earned = r.history.filter((x) => x.status === "EARNED").length;
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Invite friends" }),
    h("div.content.stack.gap-4", {}, h("div.card.card-tint-action.stack.gap-3.center", {}, h("div.small.muted", { text: "Your code" }), h("b.big-amount", { text: r.code }), h("div.row.gap-2", {}, h("button.btn.btn-secondary", { style: { flex: 1 }, text: "Copy", onclick: async () => { await copyText(r.code); toast("Code copied", { type: "success" }); } }), h("button.btn.btn-primary", { style: { flex: 1 }, text: "Share", onclick: () => toast("Share sheet opens here (demo)") }))),
      h("p.muted", { text: `Friends get a welcome voucher. You earn ${naira(RULES.referralReward)} after their first delivery.` }),
      h("div.stat-grid", { style: { gridTemplateColumns: "1fr 1fr" } }, h("div.stat", {}, h("b", { text: earned }), h("span", { text: "Friends joined" })), h("div.stat", {}, h("b", { text: naira(earned * RULES.referralReward) }), h("span", { text: "Earned" }))),
      h("div.section-title", { style: { margin: 0 }, text: "History" }), h("div.list", {}, ...r.history.map((x) => h("div.list-row", {}, h("span.lead.tint-success", { html: icon("user") }), h("div.grow", {}, h("div.title", { text: x.referee_name }), h("div.sub", { text: dateShort(x.created_at) })), h("span.tag-chip", { text: x.status === "EARNED" ? "+" + naira(RULES.referralReward) : "Pending" }))))));
}
