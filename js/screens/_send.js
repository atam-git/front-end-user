import { h, confirmDialog } from "../ui.js";
import { heroScreen } from "../hero.js";
import * as store from "../store.js";
import { go } from "../router.js";

export const STEPS = ["where", "what", "who", "price"];
export const draft = () => store.get().draft.send || {};
export const patch = (p) => store.update("draft.send", { ...draft(), ...p });
export const clearDraft = () => store.update("draft.send", null);

// Shared layout: step bar, headline, sheet, footer. The four questions in order: Where, What, Who, Price. Then Finding a mover.
export function sendLayout(step, { small, big, sub, body, footer, mood = "red" }) {
  const n = STEPS.indexOf(step) + 1;
  const exit = async () => {
    const d = draft();
    if (d.dropoff && n > 1) { const ok = await confirmDialog({ title: "Leave this delivery?", message: "Your answers are saved as a draft.", confirmLabel: "Leave", cancelLabel: "Stay" }); if (!ok) return; }
    history.length > 1 ? history.back() : go("/home", { replace: true });
  };
  const bar = h("div.stepper-top", {}, ...STEPS.map((s, i) => h("i", { class: i + 1 < n ? "done" : i + 1 === n ? "now" : "" })));
  return heroScreen({ collapse: false, mood, kick: `Step ${n} of 4`, small, big, sub, onBack: exit, body, footer, bareTop: bar });
}
