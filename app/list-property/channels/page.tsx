"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import WizardShell from "@/components/WizardShell";
import Checkbox from "@/components/Checkbox";
import WizardActions from "@/components/WizardActions";
import { useListing } from "@/components/ListingContext";
import { CheckIcon } from "@/components/Icons";
import { BRAND } from "@/lib/brand";

const SITES = ["Airbnb", "TripAdvisor", "Vrbo", "Another website"];
const NONE = "none";

export default function ChannelsStep() {
  const router = useRouter();
  const { data, update, next } = useListing();
  const [url, setUrl] = useState(data.listingUrl);
  const [imported, setImported] = useState(!!data.listingUrl);
  const sites = data.otherSites;
  const listed = sites.some((s) => s !== NONE);

  const toggle = (s: string, on: boolean) => {
    if (s === NONE) return update({ otherSites: on ? [NONE] : [] });
    update({ otherSites: on ? [...sites.filter((x) => x !== NONE), s] : sites.filter((x) => x !== s) });
  };
  const validUrl = /^https?:\/\/\S+\.\S+/.test(url);

  return (
    <WizardShell progress={{ current: 0, subSteps: 6, subIndex: 3 }}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">Save time</p>
          <h1 className="wz-title">Where else is your property listed?</h1>
          <p className="wz-lead">If your property is listed on other travel sites, you can speed up registration by importing it directly to {BRAND}.</p>

          <div className="channel-grid">
            {SITES.map((s) => <Checkbox key={s} label={s} checked={sites.includes(s)} onChange={(v) => toggle(s, v)} />)}
          </div>
          <div style={{ marginTop: 10 }}>
            <Checkbox label="My property isn't listed on any other websites" checked={sites.includes(NONE)} disabled={listed} onChange={(v) => toggle(NONE, v)} />
          </div>

          {listed && (
            <div className="import-box">
              <label htmlFor="url" className="label">Add the link from the travel site where your property is listed</label>
              <div className="import-row">
                <input id="url" className="input" placeholder="https://www.airbnb.com/rooms/xxxxxxxx" value={url} onChange={(e) => { setUrl(e.target.value); setImported(false); }} />
                <button className="btn btn-accent" disabled={!validUrl} onClick={() => { update({ listingUrl: url }); setImported(true); }}>Import</button>
              </div>
              <p className="hint" style={{ marginTop: 8 }}>Example link: https://www.airbnb.com/rooms/xxxxxxxx · <a href="#">Where can I find this link?</a></p>
              {imported && <div className="notice"><CheckIcon size={16} /> Link saved. We&apos;ll use it to pre-fill your listing details.</div>}
            </div>
          )}
          <div className="spacer-lg" />
        </div>
        <WizardActions back="/list-property/confirm" disabled={sites.length === 0} onContinue={() => router.push(next("/list-property/location"))} />
      </main>
    </WizardShell>
  );
}
