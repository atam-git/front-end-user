import { h, html, toast } from "../ui.js";
import { icon } from "../icons.js";
import { go } from "../router.js";
import { sendLayout, draft, patch } from "./_send.js";
import { SEND_CATEGORIES, PACKAGE_SIZES, RULES } from "../mock-data.js";

// Step 2. Backend (POST /order/create-order): category_id, package_size_id, description, is_asuranced, image_package (required today, request B14 asks to make it optional).
export default function () {
  const d = draft();
  let cat = d.category || "Package", size = d.size_id || null, photo = !!d.photo, ins = !!d.insurance;
  const desc = h("textarea", { rows: 3, maxlength: 200, placeholder: "What are you sending? (e.g. Documents in a brown envelope)", style: { width: "100%", border: "1px solid var(--line)", borderRadius: "16px", padding: "12px 14px", fontSize: "16px", resize: "none" } });
  desc.value = d.description || "";
  const cats = h("div.hscroll", { style: { flexWrap: "wrap" } }), sizes = h("div.stack.gap-2"), pic = h("div"), insRow = h("div"), cta = h("button.btn.btn-primary", { text: "Continue" });
  const ok = () => !!size && desc.value.trim().length >= 3 && photo;
  const paint = () => {
    cats.replaceChildren(...SEND_CATEGORIES.map((c) => h("button.pill", { type: "button", "aria-pressed": String(c === cat), text: c, onclick: () => { cat = c; paint(); } })));
    sizes.replaceChildren(...PACKAGE_SIZES.map((s) => h("button.size-card", { type: "button", "aria-pressed": String(size === s.id), onclick: () => { size = s.id; paint(); } }, h("span.sc-ico", { html: icon(s.ic) }), h("div.grow", {}, h("b", { text: s.label }), h("div.small.muted", { text: s.hint })), size === s.id ? html(icon("check")) : null)));
    pic.replaceChildren(photo ? h("div.proof", { style: { height: "110px" } }, html(icon("image", "ico-lg")), h("button.btn.btn-sm.btn-secondary", { style: { position: "absolute", right: "10px", bottom: "10px" }, text: "Retake", onclick: () => { photo = false; paint(); } }), h("span.small", { style: { position: "absolute", left: "12px", bottom: "12px", fontWeight: 700 }, text: "Photo added" }))
      : h("button.btn.btn-secondary", { type: "button", onclick: () => { photo = true; paint(); toast("Photo added (demo)", { type: "success", ms: 1200 }); } }, html(icon("camera", "ico-sm")), "Take a photo of the package"));
    insRow.replaceChildren(h("label.check-row", {}, h("input", { type: "checkbox", checked: ins, onchange: (e) => { ins = e.target.checked; } }), h("div", {}, h("b", { text: "Insure this package" }), h("div.small.muted", { text: "Insurance: " + RULES.insuranceNote + "." }))));
    cta.disabled = !ok();
  };
  desc.addEventListener("input", () => (cta.disabled = !ok()));
  cta.onclick = () => { if (!ok()) return; patch({ category: cat, size_id: size, size: PACKAGE_SIZES.find((s) => s.id === size).label, description: desc.value.trim(), photo, insurance: ins }); go("/send/who"); };
  paint();
  return sendLayout("what", { mood: "deep", small: "tell us,", big: "what is it?", sub: "Movers see this before they accept.", body: h("div.stack.gap-4", {}, h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: "Type" }), cats), h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: "Size" }), sizes), desc, h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: "Photo" }), pic, h("div.small.muted", { text: "Required so the mover and you agree on what was handed over." })), insRow), footer: cta });
}
