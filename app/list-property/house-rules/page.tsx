"use client";
import { Choices, Field, Num, Switch } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";

export default function HouseRulesStep() {
  const { data, update } = useListing();
  const time = (k: "inFrom" | "inTo" | "outFrom" | "outTo", label: string) => (
    <Field label={label}><input className="input" type="time" value={data[k]} onChange={(e) => e.target.value && update({ [k]: e.target.value })} /></Field>
  );
  return (
    <ListingStep path="house-rules" lead="Guests agree to these when they book.">
      <div className="panel">
        <h2>Check-in and check-out</h2>
        <div className="grid-2">{time("inFrom", "Check-in from")}{time("inTo", "Check-in until")}{time("outFrom", "Check-out from")}{time("outTo", "Check-out until")}</div>
      </div>
      <div className="panel">
        <Switch label="Children are welcome" on={data.children} onChange={(children) => update({ children })} />
        <Switch label="Smoking allowed" on={data.smoking} onChange={(smoking) => update({ smoking })} />
        <Switch label="Parties and events allowed" on={data.parties} onChange={(parties) => update({ parties })} />
      </div>
      <div className="panel">
        <h2>Pets</h2>
        <Choices cols label="Pets" value={data.pets} onChange={(pets) => update({ pets })} options={[{ value: "no", title: "Not allowed" }, { value: "request", title: "On request", text: "Guests ask you first" }, { value: "yes", title: "Allowed" }]} />
        {data.pets !== "no" && <div className="mt"><Field label="Pet fee per stay" hint="Enter 0 if pets stay free"><Num prefix="₹" value={data.petFee} onChange={(petFee) => update({ petFee })} /></Field></div>}
      </div>
    </ListingStep>
  );
}
