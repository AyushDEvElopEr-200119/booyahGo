"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { COUNTRIES, countryOf, Flag } from "./Flags";
import { Modal } from "./hub/ui";
import { CheckIcon, SearchIcon } from "./Icons";

const KEY = "nook-country";
const CHANGED = "nook-country-changed";
let memory: string | null = null; // used if the browser blocks storage

function read() {
  try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; }
}
function save(code: string) {
  memory = code;
  try { localStorage.setItem(KEY, code); } catch { /* blocked: kept until refresh */ }
  window.dispatchEvent(new Event(CHANGED));
}
function subscribe(run: () => void) {
  window.addEventListener(CHANGED, run);
  window.addEventListener("storage", run); // other tabs
  return () => { window.removeEventListener(CHANGED, run); window.removeEventListener("storage", run); };
}

/** The flag button in every top bar. `start` is the flag shown until someone picks a country. */
export default function CountryPicker({ look, start }: { look: "round" | "chip" | "named"; start: string }) {
  const saved = useSyncExternalStore(subscribe, read, () => null);
  const current = countryOf(saved ?? "") ?? countryOf(start)!;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const list = COUNTRIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  const close = () => { setOpen(false); setQuery(""); setTimeout(() => button.current?.focus()); }; // after the popup is gone

  return (
    <>
      <button ref={button} type="button" className={look === "round" ? "icon-round" : "chip"} aria-haspopup="dialog" aria-label={`Country: ${current.name}. Change country`} onClick={() => setOpen(true)}>
        <Flag code={current.code} size={look === "round" ? 24 : 18} />
        {look === "chip" && "EN"}{look === "named" && `${current.name} · EN`}
      </button>
      {open && (
        <Modal title="Choose your country" onClose={close}>
          <div className="input-icon">
            <SearchIcon size={18} />
            <input className="input" type="search" aria-label="Search countries" placeholder="Search countries" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <ul className="countries" data-lenis-prevent>
            {list.map((c) => (
              <li key={c.code}>
                <button type="button" aria-pressed={c.code === current.code} onClick={() => { save(c.code); close(); }}>
                  <Flag code={c.code} size={28} /><span>{c.name}</span>{c.code === current.code && <CheckIcon size={16} />}
                </button>
              </li>
            ))}
            {!list.length && <li className="countries-none">No country matches your search.</li>}
          </ul>
        </Modal>
      )}
    </>
  );
}
