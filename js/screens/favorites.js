import { h, html, pageHeader, emptyState, skeletonRows, toast } from "../ui.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { listPartners, toggleFavorite } from "../service.js";
import { partnerCard } from "../cards.js";

// Backend: FavoriteVendor table (GET /user/favorite-vendors). Shows a star on every partner so a regular place is one tap away.
export default function (ctx) {
  const body = h("div.stack.gap-3", {}, skeletonRows(3));
  const load = async () => { const d = await listPartners({}); const f = store.get().favorites; const l = d.vendors.filter((p) => f.includes(p.id));
    body.replaceChildren(...(l.length ? l.map((p) => partnerCard(p, { onFav: async (x) => { await toggleFavorite(x.id); toast("Removed from favourites"); load(); } })) : [emptyState({ ic: "star", title: "No favourites yet", text: "Tap the star on a business partner to save it here.", action: h("button.btn.btn-primary", { text: "Browse", onclick: () => go("/home") }) })])); };
  load();
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Favourites" }), h("div.content", {}, body));
}
