"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import WizardShell from "@/components/WizardShell";
import WizardActions from "@/components/WizardActions";
import { useListing } from "@/components/ListingContext";
import { CheckIcon } from "@/components/Icons";

const DEFAULTS = ["English", "Hindi"];
const MORE = ["Arabic", "Bengali", "Chinese", "French", "German", "Gujarati", "Italian", "Japanese", "Kannada", "Malayalam", "Marathi", "Portuguese", "Russian", "Spanish", "Tamil", "Telugu", "Urdu"];

export default function LanguagesStep() {
  const router = useRouter();
  const { data, update, next } = useListing();
  const [extra, setExtra] = useState<string[]>(data.languages.filter((l) => !DEFAULTS.includes(l)));
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState("");

  const toggle = (l: string) =>
    update({ languages: data.languages.includes(l) ? data.languages.filter((x) => x !== l) : [...data.languages, l] });
  const all = [...DEFAULTS, ...extra];
  const available = MORE.filter((l) => !all.includes(l));

  return (
    <WizardShell progress={{ current: 2, subSteps: 7, subIndex: 0 }}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">Property setup</p>
          <h1 className="wz-title">What languages do you or your staff speak?</h1>
          <p className="wz-lead">Select languages — guests love being welcomed in their own language.</p>

          <div className="panel">
            <p className="label" style={{ marginBottom: 12 }}>Select languages</p>
            <div className="lang-grid">
              {all.map((l) => {
                const on = data.languages.includes(l);
                return (
                  <button key={l} type="button" role="checkbox" aria-checked={on} className={`lang-chip ${on ? "on" : ""}`} onClick={() => toggle(l)}>
                    <span className="tick">{on && <CheckIcon size={11} />}</span>{l}
                  </button>
                );
              })}
            </div>
            <div style={{ borderTop: "1px solid var(--line)", marginTop: 22, paddingTop: 18 }}>
              {!adding ? (
                <button type="button" className="link-btn" onClick={() => setAdding(true)}>+ Add additional languages</button>
              ) : (
                <div className="lang-add">
                  <select className="select" value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Language">
                    <option value="">Select a language</option>
                    {available.map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <button
                    className="btn btn-primary" disabled={!pick}
                    onClick={() => { setExtra([...extra, pick]); update({ languages: [...data.languages, pick] }); setPick(""); }}
                  >Add</button>
                </div>
              )}
            </div>
          </div>
          <div className="spacer-lg" />
        </div>
        <WizardActions back="/list-property/photos" disabled={data.languages.length === 0} onContinue={() => router.push(next("/list-property/details"))} />
      </main>
    </WizardShell>
  );
}
