// Single store with localStorage persistence. No backend: this is the whole "server state".
import { SCENARIOS, defaultState } from "./mock-data.js";

const KEY = "sonic-user-redesign/v1";
let state = load();
const subs = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch (e) {}
  return defaultState();
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

export const get = () => state;
export function set(patch) {
  state = typeof patch === "function" ? patch(state) : { ...state, ...patch };
  persist();
  subs.forEach((fn) => fn(state));
}
export function update(path, value) {
  const keys = path.split(".");
  const next = structuredClone(state);
  let o = next;
  for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]] ??= {};
  o[keys.at(-1)] = typeof value === "function" ? value(o[keys.at(-1)]) : value;
  state = next;
  persist();
  subs.forEach((fn) => fn(state));
}
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
export function reset() { state = defaultState(); persist(); subs.forEach((fn) => fn(state)); }
export function applyScenario(id) {
  const s = SCENARIOS[id];
  if (!s) return;
  state = s(defaultState());
  persist();
  subs.forEach((fn) => fn(state));
}

// Change one order in place (all order mutations go through here).
export function patchOrder(order_id, patch) {
  set((s) => ({ ...s, orders: s.orders.map((o) => (o.order_id === order_id ? { ...o, ...(typeof patch === "function" ? patch(o) : patch) } : o)) }));
}
export const orderById = (id) => state.orders.find((o) => o.order_id === id);
export const unread = () => state.notifications.filter((n) => !n.is_read).length;
export const addNotification = (n) => set((s) => ({ ...s, notifications: [{ id: "n-" + Date.now() + Math.random().toString(36).slice(2, 5), is_read: false, created_at: new Date().toISOString(), order_id: null, ...n }, ...s.notifications] }));
