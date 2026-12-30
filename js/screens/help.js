import { h, html, pageHeader } from "../ui.js";
import { icon } from "../icons.js";
import { FAQS, CONTACT_INFO } from "../mock-data.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { dateShort } from "../format.js";

// Backend: GET /user/faqs and /user/contact-info (FAQS + CONTACT_INFO). In-app, so people do not leave to an external web page like today.
export default function () {
  const cats = [...new Set(FAQS.map((f) => f.category))];
  const tel = (n) => "tel:" + n.replace(/[^\d+]/g, "");
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Help and contact" }), h("div.content.stack.gap-4", {},
    h("div.row.gap-3", {}, h("a.btn.btn-primary", { href: "https://wa.me/" + CONTACT_INFO.whatsapp.replace(/\D/g, ""), target: "_blank", style: { flex: 1, color: "#fff" } }, html(icon("chat", "ico-sm")), "WhatsApp"), h("a.btn.btn-secondary", { href: "mailto:" + CONTACT_INFO.email, style: { flex: 1, color: "var(--ink)" } }, html(icon("mail", "ico-sm")), "Email")),
    h("div.small.muted.center", { text: "Open " + CONTACT_INFO.business_hours }),
    ...(store.get().tickets.length ? [h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: "My reports" }), h("div.list", {}, ...store.get().tickets.map((t) => h("button.list-row", { type: "button", onclick: () => go("/order/" + t.order_id) }, h("span.lead.tint-info", { html: icon("flag") }), h("div.grow", {}, h("div.title", { text: t.kind }), h("div.sub", { text: `${dateShort(t.created_at)} · Open, we reply within a few hours` })), html(icon("chevron", "chev"))))))] : []),
    ...cats.map((c) => h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: c }), ...FAQS.filter((f) => f.category === c).map((f) => h("details.card", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("summary", { style: { fontWeight: 700, color: "var(--ink)", cursor: "pointer", listStyle: "none" }, text: f.question }), h("p.small.muted", { style: { marginTop: "8px" }, text: f.answer })))))));
}
