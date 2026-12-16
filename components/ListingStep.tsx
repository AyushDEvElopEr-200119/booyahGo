"use client";
import { useRouter } from "next/navigation";
import { stepInfo } from "@/lib/listing";
import { useListing } from "./ListingContext";
import WizardActions from "./WizardActions";
import WizardShell, { SECTIONS } from "./WizardShell";

/** Frame for a form step: progress, heading, and Back / Continue worked out from the step order. */
export default function ListingStep({ path, lead, children }: { path: string; lead: string; children: React.ReactNode }) {
  const router = useRouter();
  const { data, next } = useListing();
  const s = stepInfo(`/list-property/${path}`);
  const problem = s.problem(data);

  return (
    <WizardShell progress={s.progress}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">{SECTIONS[s.section]}</p>
          <h1 className="wz-title">{s.title}</h1>
          <p className="wz-lead">{lead}</p>
          <div className="wz-stack">{children}</div>
          <div className="spacer-lg" />
        </div>
        <WizardActions back={s.back} disabled={!!problem} note={problem} onContinue={() => router.push(next(s.next!))} />
      </main>
    </WizardShell>
  );
}

export function Counter({ label, value, onChange, min = 0, max = 30 }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="counter">
      <span>{label}</span>
      <div className="stepper-input">
        <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output aria-label={label}>{value}</output>
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}
