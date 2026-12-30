import { h, field, button, gateButton } from "../ui.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { rules } from "../api.js";
import { sendLayout, draft, patch } from "./_send.js";
import { placePicker } from "./_places.js";
import { icon } from "../icons.js";

// Step 3. Sender is prefilled from the saved pickup address. Receiver prefilled when a saved receiver was chosen.
export default function () {
  const d = draft();
  const u = store.get().user;
  const sn = field({ label: "Your name", name: "sn", value: d.sender_name || `${u.first_name} ${u.last_name}`.trim(), validate: rules.name("Name") });
  const sp = field({ label: "Your phone", name: "sp", inputmode: "tel", value: (d.sender_phone || u.phone || "").replace("+234", "0"), validate: rules.phone });
  const rn = field({ label: "Receiver name", name: "rn", value: d.receiver_name || "", validate: rules.name("Name") });
  const rp = field({ label: "Receiver phone", name: "rp", inputmode: "tel", value: (d.receiver_phone || "").replace("+234", "0"), validate: rules.phone });
  const saved = store.get().receiverAddresses;
  const cta = button("Continue", { onClick: () => { patch({ sender_name: sn.value, sender_phone: sp.value, receiver_name: rn.value, receiver_phone: rp.value }); go("/send/price"); } });
  gateButton(cta, () => sn.valid && sp.valid && rn.valid && rp.valid);
  return sendLayout("who", { mood: "ink", small: "last details,", big: "who is it for?", sub: "We call both of you if the mover cannot find you.",
    body: h("div.stack.gap-4", {}, h("form.stack.gap-3", { onsubmit: (e) => e.preventDefault() }, h("div.section-title", { style: { margin: 0 }, text: "Receiver" }), rn.el, rp.el,
      saved.length ? h("div.hscroll", {}, ...saved.map((r) => h("button.pill", { type: "button", onclick: () => { rn.value = r.receiver_name; rp.value = r.receiver_phone.replace("+234", "0"); } }, h("span", { html: icon("user", "ico-sm") }), r.receiver_name))) : null,
      h("div.section-title", { text: "You (sender)" }), sn.el, sp.el)), footer: cta });
}
