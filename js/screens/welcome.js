import { h, html, button } from "../ui.js";
import { icon } from "../icons.js";
import { go } from "../router.js";
import * as store from "../store.js";

// Same three promises as the current app's onboarding (onboard_content.dart): Flexible Payment, Quick Delivery, Real time Tracking.
const SLIDES = [
  { ic: "bolt", title: "Quick delivery", text: "Send a package or order from a business partner near you. A mover collects it and brings it over." },
  { ic: "pin", title: "Real time tracking", text: "Follow your order from pick up to delivery, and share the live link with whoever is receiving it." },
  { ic: "wallet", title: "Flexible payment", text: "Pay with your card or bank transfer. Your welcome voucher applies by itself." },
];

export default function () {
  let i = 0;
  const art = h("div.avatar.avatar-lg", { style: { background: "rgba(255,255,255,.2)", color: "#fff", width: "104px", height: "104px" } });
  const title = h("h1"), text = h("p"), dots = h("div.dots");
  const next = button("Continue", { kind: "btn-white", onClick: () => advance() });
  const paint = () => {
    const s = SLIDES[i];
    art.innerHTML = icon(s.ic, "ico-lg");
    title.textContent = s.title; text.textContent = s.text;
    dots.replaceChildren(...SLIDES.map((_, n) => h("i", { class: n === i ? "on" : "" })));
    next.lastChild.textContent = i === SLIDES.length - 1 ? "Get started" : "Continue";
  };
  const finish = () => { store.update("session.onboarded", true); go("/signup"); };
  const advance = () => (i < SLIDES.length - 1 ? (i++, paint()) : finish());
  const root = h("div.hero", { style: { backgroundImage: "url(assets/img/sign_in_screen.webp)", backgroundPosition: "32% 0%" } },
    h("div.row.between", { style: { position: "absolute", top: "calc(var(--safe-top) + 16px)", left: "24px", right: "24px", zIndex: 2 } },
      h("img", { src: "assets/img/logo-white.png", alt: "Sonic Mega Logistics", style: { height: "34px", width: "auto" } }),
      h("button.btn.btn-sm.btn-ghost", { style: { color: "#fff" }, onclick: finish, text: "Skip" })),
    h("div.stack.gap-4", {}, art, title, text, dots,
      h("div.stack.gap-2.mt-4", {}, next,
        h("button.btn", { type: "button", style: { color: "#fff", background: "rgba(255,255,255,.14)", border: "2px solid rgba(255,255,255,.9)", fontWeight: 700 }, onclick: () => { store.update("session.onboarded", true); go("/login"); }, text: "I already have an account" }))));
  paint();
  return root;
}
