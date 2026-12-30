import { h, html, emptyState, skeletonRows, errorState, toast } from "../ui.js";
import { icon } from "../icons.js";
import { heroScreen } from "../hero.js";
import * as store from "../store.js";
import { listPartners, toggleFavorite } from "../service.js";
import { partnerCard } from "../cards.js";
import { PARTNER_LABEL } from "../mock-data.js";

// GET /vendor/browse?business_type=&search=  Closed partners stay visible (greyed, with opening time); the backend returns is_open and opens_at.
export default function (ctx) {
  const type = ctx.params.type;
  const lbl = PARTNER_LABEL[type] || { many: "Partners", one: "Partner" };
  let q = "", data = null, failed = false, onlyOpen = false;
  const list = h("div.stack.gap-3");
  const search = h("input", { type: "search", placeholder: `Search ${lbl.many.toLowerCase()}`, "aria-label": "Search", style: { border: 0, outline: 0, background: "transparent", flex: 1, fontSize: "16px", minHeight: "48px" } });
  const open = h("button.pill", { type: "button", "aria-pressed": "false", text: "Open now", onclick: () => { onlyOpen = !onlyOpen; open.setAttribute("aria-pressed", String(onlyOpen)); paint(); } });
  const fav = async (p) => { try { await toggleFavorite(p.id); toast(p.is_favorite ? "Removed from favourites" : "Saved to favourites"); load(); } catch { toast("Could not update favourites", { type: "error" }); } };
  const paint = () => {
    if (failed) return list.replaceChildren(errorState({ onRetry: load }));
    if (!data) return list.replaceChildren(skeletonRows(4));
    const v = data.vendors.filter((p) => !onlyOpen || p.is_open);
    list.replaceChildren(...(v.length ? v.map((p) => partnerCard(p, { onFav: fav })) : [emptyState({ ic: "store", title: "Nothing found", text: q ? "Try a different name." : `No ${lbl.many.toLowerCase()} are taking orders near you yet.` })]));
  };
  const load = async () => { try { data = await listPartners({ business_type: type, search: q }); failed = false; } catch { failed = true; } paint(); };
  let t; search.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { q = search.value; load(); }, 300); });
  paint(); load();
  return heroScreen({ mood: "deep", kick: "Business partners", small: "near you,", big: lbl.many,
    body: h("div.stack.gap-4", {}, h("div.control", { style: { display: "flex", alignItems: "center", gap: "8px", padding: "0 16px", borderRadius: "26px", background: "var(--field)" } }, html(icon("search", "ico-sm")), search), h("div.hscroll", {}, open), list) });
}
