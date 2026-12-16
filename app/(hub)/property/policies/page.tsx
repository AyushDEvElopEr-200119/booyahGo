"use client";
import { useDraft } from "@/components/hub/HubContext";
import { Card, Choices, Field, Num, Page, SaveBar, Switch } from "@/components/hub/ui";

export default function PoliciesPage() {
  const { draft: p, patch, dirty, save, reset } = useDraft("policies");
  const time = (k: "inFrom" | "inTo" | "outFrom" | "outTo" | "quietFrom" | "quietTo", label: string) => (
    <Field label={label}><input className="input" type="time" required value={p[k]} onChange={(e) => e.target.value && patch({ [k]: e.target.value })} /></Field>
  );
  const problem = p.inTo <= p.inFrom ? "Check-in must end after it starts" : p.outTo <= p.outFrom ? "Check-out must end after it starts" : p.outTo > p.inFrom ? "Check-out should end before check-in starts" : undefined;

  return (
    <Page section="Property" title="Property policies" lead="Your house rules. Guests see these before they book.">
      <Card title="Check-in and check-out">
        <div className="grid-2">
          {time("inFrom", "Check-in from")}{time("inTo", "Check-in until")}
          {time("outFrom", "Check-out from")}{time("outTo", "Check-out until")}
        </div>
      </Card>
      <Card title="Children and age">
        <Switch label="Children are welcome" on={p.children} onChange={(children) => patch({ children })} />
        {p.children && <Switch label="Cots available" sub="Guests can ask for a cot when they book" on={p.cot} onChange={(cot) => patch({ cot })} />}
        <div className="mt"><Field label="Youngest age to check in alone"><Num min={18} max={30} suffix="years" value={p.minAge} onChange={(minAge) => patch({ minAge })} /></Field></div>
      </Card>
      <Card title="Pets">
        <Choices cols label="Pets" value={p.pets} onChange={(pets) => patch({ pets })} options={[{ value: "no", title: "Not allowed" }, { value: "request", title: "On request", text: "Guests ask you first" }, { value: "yes", title: "Allowed" }]} />
        {p.pets !== "no" && <div className="mt"><Field label="Pet fee per stay" hint="Enter 0 if pets stay free"><Num prefix="₹" value={p.petFee} onChange={(petFee) => patch({ petFee })} /></Field></div>}
      </Card>
      <Card title="House rules">
        <Switch label="Smoking allowed" on={p.smoking} onChange={(smoking) => patch({ smoking })} />
        <Switch label="Parties and events allowed" on={p.parties} onChange={(parties) => patch({ parties })} />
        <Switch label="Quiet hours" on={p.quiet} onChange={(quiet) => patch({ quiet })} />
        {p.quiet && <div className="grid-2 mt">{time("quietFrom", "Quiet from")}{time("quietTo", "Quiet until")}</div>}
      </Card>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={problem} />
    </Page>
  );
}
