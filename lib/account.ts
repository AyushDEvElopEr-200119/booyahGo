// The partner account made on the sign-up page. Frontend-only: kept in this browser.
// This is not real authentication, so the password is never stored.
import { useSyncExternalStore } from "react";

export type Account = { first: string; last: string; email: string; phone: string; signedIn: boolean };

const KEY = "nook-account";
const CHANGED = "nook-account-changed";

const raw = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
function parse(text: string | null): Account | null {
  try { return text ? JSON.parse(text) : null; } catch { return null; }
}
export const loadAccount = () => parse(raw());
export function saveAccount(a: Account) {
  try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { return false; }
  window.dispatchEvent(new Event(CHANGED));
  return true;
}

const same = (a: Account | null, name: string) => !!a && a.email.toLowerCase() === name.trim().toLowerCase();
export const accountExists = (email: string) => same(loadAccount(), email);
/** Any username gets in for now; the saved name shows only for the account's own email. */
export function signIn(username: string) {
  const a = loadAccount();
  if (a) saveAccount({ ...a, signedIn: same(a, username) });
}
export function signOut() {
  const a = loadAccount();
  if (a) saveAccount({ ...a, signedIn: false });
}

function subscribe(run: () => void) {
  window.addEventListener(CHANGED, run);
  window.addEventListener("storage", run);
  return () => { window.removeEventListener(CHANGED, run); window.removeEventListener("storage", run); };
}
/** The signed-in partner, or null. */
export function useAccount() {
  const a = parse(useSyncExternalStore(subscribe, raw, () => null));
  return a?.signedIn ? a : null;
}

/** Answers a new listing can start with. */
export function listingDefaults() {
  const a = loadAccount();
  return a?.signedIn ? { hostName: a.first, ownerName: `${a.first} ${a.last}`, email: a.email, phone: a.phone } : {};
}
