import { h, html, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import { tabScreen } from "../tab-screen.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { initials, naira } from "../format.js";
import { RULES } from "../mock-data.js";

const row = (ic, title, sub, to, tint = "") => h("button.list-row", { type: "button", onclick: () => (typeof to === "function" ? to() : go(to)) }, h("span.lead" + tint, { html: icon(ic) }), h("div.grow", {}, h("div.title", { text: title }), sub && h("div.sub", { text: sub })), html(icon("chevron", "chev")));

export default function () {
  const s = store.get(), u = s.user;
  const logout = async () => {
    const ok = await confirmDialog({ title: "Log out?", message: "You can log back in any time.", confirmLabel: "Log out" });
    if (ok) { store.update("session.loggedIn", false); go("/login", { replace: true }); }
  };
  return tabScreen({ mood: "ink", kick: "Account", small: "hello,", big: u.first_name || "you", body: h("div.stack.gap-4", {},
    h("button.card.row.gap-3", { type: "button", style: { textAlign: "left", width: "100%" }, onclick: () => go("/account/profile") }, h("span.mv-ava", { style: { width: "56px", height: "56px", fontSize: "20px" }, text: initials(`${u.first_name} ${u.last_name}`) }), h("div.grow", {}, h("b", { text: `${u.first_name} ${u.last_name}`.trim() }), h("div.small.muted", { text: u.email || u.phone })), html(icon("chevron", "chev"))),
    h("div.list", {}, row("pin", "Saved addresses", "Pickup and drop-off places", "/account/addresses"), row("wallet", "Cards", `${s.cards.length} saved`, "/account/cards")),
    h("div.list", {}, row("star", "Favourites", "Your saved businesses", "/favorites"), row("gift", "Invite friends", `Earn ${naira(RULES.referralReward)} per friend`, "/account/referral")),
    h("div.list", {}, row("shield", "Security", "Password", "/account/security"), row("settings", "Settings", "Theme and notifications", "/account/settings"), row("help", "Help and contact", "Answers, call or chat", "/help")),
    h("div.list", {}, row("logout", "Log out", "", logout, ".tint-danger")))});
}
