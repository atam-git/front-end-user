import { h, html, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call } from "../api.js";
import { dayLabel, timeShort, initials } from "../format.js";
import { MOVERS, moverName } from "../mock-data.js";

// Customer to mover chat. Backend: POST /user/chat { order_id, message }; messages arrive from Firestore. No read receipts or attachments in the backend, so none are shown.
const QUICK = ["I am outside", "Please call me", "Leave it with the security", "I am running late", "Thank you"];
export default function (ctx) {
  const key = ctx.params.id, o = store.orderById(key), m = MOVERS.find((x) => x.public_id === o?.driver_id);
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const closed = !o || ["DELIVERED", "CANCELLED", "REJECTED"].includes(o.order_status);
  if (store.get().chatUnread?.[key]) store.update("chatUnread." + key, 0);
  const thread = () => store.get().chat?.[key] || [];
  const save = (l) => store.update("chat." + key, l);
  const log = h("div.stack.gap-2", { role: "log", style: { flex: 1, overflowY: "auto", padding: "16px 16px 8px" } });
  const paint = () => {
    const l = thread(); log.replaceChildren();
    if (!l.length) return log.append(h("div.empty", { style: { margin: "auto" } }, h("div.art", { html: icon("chat", "ico-lg") }), h("h3", { text: "No messages yet" }), h("p", { text: "Say hello, or tap a quick reply." })));
    let last = "";
    l.forEach((x) => { const d = dayLabel(x.at); if (d !== last) { last = d; log.append(h("div.tiny.muted.center.bold", { style: { margin: "8px 0" }, text: d })); } log.append(h("div.stack", { style: { alignItems: x.from === "me" ? "flex-end" : "flex-start", gap: "2px" } }, h("div.bubble." + (x.from === "me" ? "me" : "them"), { text: x.text }), x.status === "failed" ? h("button", { style: { color: "var(--red)", fontWeight: 700, fontSize: "13px", minHeight: "32px" }, text: "Not sent. Tap to retry", onclick: () => { save(thread().filter((k) => k.id !== x.id)); send(x.text); } }) : h("span.tiny.muted", { text: x.status === "sending" ? "Sending…" : timeShort(x.at) }))); });
    log.scrollTop = log.scrollHeight;
  };
  const send = async (text) => { text = text.trim(); if (!text) return; const msg = { id: "m" + Date.now(), from: "me", text, at: new Date().toISOString(), status: "sending" }; save([...thread(), msg]); try { await call(() => {}, { ms: 500 }); save(thread().map((x) => (x.id === msg.id ? { ...x, status: "sent" } : x))); setTimeout(() => { if (/outside|call/i.test(text)) save([...thread(), { id: "r" + Date.now(), from: "them", text: "Okay, noted. See you shortly.", at: new Date().toISOString(), status: "sent" }]); }, 1800); } catch { toast("Check your connection, then tap Not sent under the message to retry.", { type: "error", title: "Message not sent" }); save(thread().map((x) => (x.id === msg.id ? { ...x, status: "failed" } : x))); } };
  const input = h("input", { placeholder: "Write a message", maxlength: 500, "aria-label": "Message", style: { flex: 1, border: 0, outline: 0, background: "transparent", fontSize: "16px", minHeight: "48px" } });
  const sendBtn = h("button.icon-btn", { "aria-label": "Send", style: { background: "var(--red)", color: "#fff", width: "48px", height: "48px" }, html: icon("send"), onclick: () => { const t = input.value; input.value = ""; send(t); } });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") sendBtn.click(); });
  root.append(h("div.row.gap-3", { style: { padding: "8px 12px", paddingTop: "calc(var(--safe-top) + 8px)", background: "var(--card)", boxShadow: "0 1px 0 var(--line)", flex: "none" } }, h("button.icon-btn", { "aria-label": "Back", html: icon("back"), onclick: () => history.back() }), h("span.mv-ava", { style: { width: "40px", height: "40px", fontSize: "14px" }, text: m ? initials(moverName(m)) : "M" }), h("div.grow", {}, h("b", { text: m ? moverName(m) : "Your mover" }), h("div.tiny.muted", { text: o ? `Order ${o.order_number}` : "" })), h("button.icon-btn", { "aria-label": "Call", style: { background: "var(--field)" }, html: icon("phone"), onclick: () => go(`/order/${key}/call`) })),
    h("div.banner.banner-info", { style: { margin: "8px 16px 0", flex: "none" } }, html(icon("shield", "ico-sm")), "Keep this chat about the delivery. Never share bank details."), log,
    closed ? h("div.banner.banner-info", { style: { margin: "8px 16px calc(12px + var(--safe-bottom))", flex: "none" } }, html(icon("info", "ico-sm")), "This delivery is finished, so the chat is closed. Report a problem if you need help.") : h("div.stack.gap-2", { style: { padding: "8px 0 calc(12px + var(--safe-bottom))", background: "var(--card)", boxShadow: "0 -1px 0 var(--line)", flex: "none" } }, h("div.hscroll", { style: { padding: "0 16px" } }, ...QUICK.map((t) => h("button.pill", { type: "button", text: t, onclick: () => send(t) }))), h("div.row.gap-2", { style: { padding: "0 12px 0 16px" } }, h("div", { style: { flex: 1, padding: "0 16px", borderRadius: "26px", background: "var(--field)", display: "flex" } }, input), sendBtn)));
  paint(); ctx.onCleanup(store.subscribe(() => { if (store.get().chatUnread?.[key]) store.update("chatUnread." + key, 0); paint(); }));
  return root;
}
