"use client";
import Link from "next/link";
import { useState } from "react";
import { useListing } from "@/components/ListingContext";
import WizardShell from "@/components/WizardShell";
import { STEPS, stepInfo, summary } from "@/lib/listing";
import { addProperty } from "@/lib/properties";
import { useNav } from "@/lib/useNav";

export default function ReviewStep() {
  const { data, finish } = useListing();
  const { pending, go } = useNav();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const s = stepInfo("/list-property/review");
  const missing = STEPS.map((x) => ({ href: x.path, text: x.problem(data) })).filter((x) => x.text);

  async function submit() {
    setSaving(true);
    const id = await addProperty(data);
    if (id) { finish(); go(`/properties/${id}`); return; }
    setSaving(false);
    setError("Your browser couldn't save this property. Free up some space, or leave private browsing, and try again.");
  }

  return (
    <WizardShell progress={s.progress}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">Review and complete</p>
          <h1 className="wz-title">{s.title}</h1>
          <p className="wz-lead">Use Edit to change an answer. Once you add the property, you can find it under My properties. It is saved in this browser only.</p>
          <div className="wz-stack">
            {missing.length > 0 && (
              <div className="tip" role="status">
                <h3>Still to do before you can finish</h3>
                {missing.map((m) => <p key={m.href} style={{ marginBottom: 4 }}><Link href={m.href}>{m.text}</Link></p>)}
              </div>
            )}
            {summary(data, data.photos.length).map((sec) => (
              <section key={sec.title} className="panel">
                <h2>{sec.title}</h2>
                <dl className="review-list">
                  {sec.rows.map(([k, v, href]) => (
                    <div key={k} className="review-row"><dt>{k}</dt><dd>{v}</dd><Link href={href} aria-label={`Edit ${k.toLowerCase()}`}>Edit</Link></div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
          {error && <p className="error-text" role="alert" style={{ marginTop: 14 }}>{error}</p>}
          <div className="spacer-lg" />
        </div>
        <div className="wz-actions">
          <Link href={s.back!} className="btn btn-ghost">Back</Link>
          <button type="button" className="btn btn-primary push" disabled={missing.length > 0 || saving || pending} onClick={submit}>Add property {(saving || pending) && <span className="spin" />}</button>
        </div>
      </main>
    </WizardShell>
  );
}
