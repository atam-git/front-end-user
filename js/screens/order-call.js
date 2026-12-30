import { h, html } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { heroScreen } from "../hero.js";
import { MOVERS, moverName } from "../mock-data.js";
import { initials } from "../format.js";

// Voice call is placed through the phone dialer in the real app (the mover's number is returned on order-track).
export default function (ctx) {
  const o = store.orderById(ctx.params.id), m = MOVERS.find((x) => x.public_id === o?.driver_id);
  let sec = 0; const t = h("div.hl-small", { style: { fontFamily: "var(--font-display)", color: "#fff" }, text: "Calling…" });
  const iv = setInterval(() => { sec++; if (sec > 2) t.textContent = `${String(Math.floor((sec - 2) / 60)).padStart(2, "0")}:${String((sec - 2) % 60).padStart(2, "0")}`; }, 1000);
  ctx.onCleanup(() => clearInterval(iv));
  const ctl = (ic, label) => h("button.stack.gap-2", { type: "button", style: { alignItems: "center", color: "#fff", fontSize: "12px", fontWeight: 600 } }, h("span.icon-btn.on-ground", { html: icon(ic) }), label);
  return heroScreen({ collapse: false, mood: "ink", back: false, bare: true, small: "calling", big: m ? m.first_name : "your mover",
    body: h("div.stack", { style: { flex: 1, alignItems: "center", justifyContent: "space-between", padding: "24px 24px calc(32px + var(--safe-bottom))" } },
      h("div.stack.gap-4", { style: { alignItems: "center", marginTop: "24px" } }, h("div.mv-ava.pulse", { style: { width: "120px", height: "120px", fontSize: "36px" }, text: m ? initials(moverName(m)) : "M" }), t, h("div", { style: { color: "#cdbdb8" }, text: m ? m.phone : "" })),
      h("div.row.gap-6", {}, ctl("micoff", "Mute"), ctl("speaker", "Speaker"), h("button.stack.gap-2", { type: "button", style: { alignItems: "center", color: "#fff", fontSize: "12px", fontWeight: 600 }, onclick: () => history.back() }, h("span.icon-btn", { style: { background: "var(--red)", color: "#fff" }, html: icon("hangup") }), "End")))
  });
}
