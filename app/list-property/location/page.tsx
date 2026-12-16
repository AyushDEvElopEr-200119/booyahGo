"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import WizardShell from "@/components/WizardShell";
import WizardActions from "@/components/WizardActions";
import Checkbox from "@/components/Checkbox";
import { useListing, type Address } from "@/components/ListingContext";
import { InfoIcon, PinIcon, SearchIcon } from "@/components/Icons";
import { COUNTRIES, PLACES, mapEmbedUrl, type Place } from "@/lib/places";

export default function LocationStep() {
  const router = useRouter();
  const { data, update, next } = useListing();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [hl, setHl] = useState(0);
  const [addr, setAddr] = useState<Address | null>(data.address);
  const [zoom, setZoom] = useState(data.address ? 14 : 4);
  const [syncPin, setSyncPin] = useState(true);
  const [touched, setTouched] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? PLACES.filter((p) => `${p.name} ${p.sub}`.toLowerCase().includes(q)) : PLACES.slice(0, 5);
    return list.slice(0, 6);
  }, [query]);

  function choose(p: Place) {
    setQuery(p.name);
    setFocused(false);
    setTouched(false);
    setZoom(p.zoom);
    setAddr({ street: p.name, unit: "", country: p.country, city: p.city, postcode: p.postcode ?? "", lat: p.lat, lon: p.lon });
  }

  const center = addr ?? { lat: 21, lon: 70 };
  const mapSrc = mapEmbedUrl(center.lat, center.lon, zoom, !!addr);
  const missing = !!addr && (!addr.city.trim() || !addr.street.trim());

  function onContinue() {
    setTouched(true);
    if (!addr || missing) return;
    update({ address: addr });
    router.push(next("/list-property/channel-manager"));
  }

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddr((a) => (a ? { ...a, [k]: e.target.value } : a));

  return (
    <WizardShell progress={{ current: 0, subSteps: 6, subIndex: 4 }}>
      <main className="wz-body">
        <div className="wz-inner wide">
          <p className="eyebrow">Location</p>
          <h1 className="wz-title">Where is your property?</h1>
          <p className="wz-lead">Guests will use this to find you. We only share the exact address after a booking.</p>

          <div className="loc">
            <div className="panel">
              {!addr ? (
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="addr">Find your address</label>
                  <div className="input-icon">
                    <SearchIcon size={18} />
                    <input
                      id="addr" autoComplete="off" placeholder="Start typing your address"
                      className={`input ${touched ? "input-error" : ""}`}
                      value={query}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setTimeout(() => setFocused(false), 150)}
                      onChange={(e) => { setQuery(e.target.value); setHl(0); setFocused(true); }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") setHl((h) => Math.min(h + 1, suggestions.length - 1));
                        if (e.key === "ArrowUp") setHl((h) => Math.max(h - 1, 0));
                        if (e.key === "Enter" && suggestions[hl]) choose(suggestions[hl]);
                      }}
                    />
                  </div>
                  {touched && <span className="error-text">Select your address from the list</span>}
                  <p className="hint" style={{ marginTop: 12 }}>Try &ldquo;Bellandur&rdquo;, &ldquo;India Gate&rdquo; or &ldquo;Mumbai&rdquo;.</p>
                </div>
              ) : (
                <>
                  <div className="addr-chosen">
                    <span className="pin"><PinIcon size={18} /></span>
                    <span className="grow"><b>{addr.street || "Your address"}</b><span className="hint">{[addr.city, addr.country].filter(Boolean).join(", ")}</span></span>
                    <button type="button" className="link-btn" onClick={() => { setAddr(null); setQuery(""); setZoom(4); }}>Change</button>
                  </div>
                  <div className="field">
                    <label htmlFor="street">Street address</label>
                    <input id="street" className={`input ${touched && !addr.street.trim() ? "input-error" : ""}`} value={addr.street} onChange={set("street")} />
                  </div>
                  <div className="field">
                    <label htmlFor="unit">Apartment or floor number (optional)</label>
                    <input id="unit" className="input" placeholder="Apartment, building, floor, etc" value={addr.unit} onChange={set("unit")} />
                  </div>
                  <div className="field">
                    <label htmlFor="country">Country/region</label>
                    <select id="country" className="select" value={addr.country} onChange={set("country")}>
                      {[addr.country, ...COUNTRIES.filter((c) => c !== addr.country)].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="city">City</label>
                      <input id="city" className={`input ${touched && !addr.city.trim() ? "input-error" : ""}`} value={addr.city} onChange={set("city")} />
                    </div>
                    <div className="field">
                      <label htmlFor="post">Post code / Zip code</label>
                      <input id="post" className="input" value={addr.postcode} onChange={set("postcode")} />
                    </div>
                  </div>
                  <p className="postcode-hint" style={{ marginTop: -8, marginBottom: 12 }}><InfoIcon size={16} /> Do you need to add a postcode?</p>
                  <Checkbox plain checked={syncPin} onChange={setSyncPin} label="Update the address when moving the pin on the map." />
                </>
              )}
              {!addr && focused && suggestions.length > 0 && (
                <div className="suggest" role="listbox">
                  {suggestions.map((p, i) => (
                    <button key={p.name} role="option" aria-selected={i === hl} className={i === hl ? "hl" : ""} onMouseDown={() => choose(p)}>
                      <span className="pin"><PinIcon size={16} /></span>
                      <span><b>{p.name}</b>{p.sub && <small>{p.sub}</small>}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="map-card">
              <iframe key={mapSrc} title="Property location map" src={mapSrc} loading="lazy" />
              <span className="map-badge"><PinIcon size={14} /> {addr ? "Pin placed — drag the map to fine-tune" : "Search to drop a pin"}</span>
            </div>
          </div>
          <div className="spacer-lg" />
        </div>
        <WizardActions back="/list-property/channels" onContinue={onContinue} />
      </main>
    </WizardShell>
  );
}
