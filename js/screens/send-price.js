import { h, html, button, toast, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { naira } from "../format.js";
import { friendly } from "../api.js";
import { sendLayout, draft, patch, clearDraft } from "./_send.js";
import { suggestFare, voucherInfo, createPackageOrder } from "../service.js";
import { priceRows } from "../cards.js";
import { PRICING } from "../mock-data.js";

// Step 4. Suggested fare from the distance, you can adjust within a range. Movers bid on it in the next step. Voucher shows before you commit.
export default function () {
  const d = draft(), sg = suggestFare(d.distance_km || 5), v = voucherInfo();
  let fare = d.fare || sg.suggested;
  const amt = h("b.big-amount"), sum = h("div.card"), hint = h("div.small.muted");
  const paint = () => {
    patch({ fare });
    amt.textContent = naira(fare);
    const disc = v.has_voucher ? Math.min(v.remaining, fare) : 0;
    hint.textContent = fare < sg.suggested ? "Lower offers can take longer to get a mover." : fare > sg.suggested ? "A higher offer gets a mover faster." : "Fair price for this distance.";
    sum.replaceChildren(priceRows([["Your offer to the mover", fare], ["Service fee", PRICING.service_fee], disc ? ["Welcome voucher", disc, { minus: true, note: "Applied to the delivery fee" }] : null, ["Total", fare + PRICING.service_fee - disc, { strong: true }]]));
  };
  const step = (dir) => { fare = Math.min(sg.max, Math.max(sg.min, fare + dir * 100)); paint(); };
  const cta = button("Find a mover", { onClick: async () => {
    try {
      const o = await createPackageOrder({ ...draft(), fare });
      store.update("pending.package", o.order_id);
      go("/send/finding/" + o.order_id, { replace: true });
    } catch (e) { toast(friendly(e), { type: "error" }); }
  } });
  paint();
  return sendLayout("price", { small: "name your", big: "price", sub: `${d.distance_km} km. Movers bid on your offer.`, body: h("div.stack.gap-4", {},
    h("div.fare-box", {}, h("div.small.muted", { text: "Suggested " + naira(sg.suggested) }), amt, hint, h("div.fare-ctl", {}, h("button", { "aria-label": "Lower offer", html: icon("minus"), onclick: () => step(-1) }), h("button", { "aria-label": "Raise offer", html: icon("plus"), onclick: () => step(1) }))),
    sum, h("div.card.card-tint-info.small", { text: "You only pay after you pick a mover. Nothing is charged now." }),
    h("div.list", {}, h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: `${d.size} · ${d.category}` }), h("div.sub", { text: `${d.pickup.address} to ${d.dropoff.address}` }))))), footer: cta });
}
