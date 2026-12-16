"use client";
import { Choices, Field, Segmented } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep, { Counter } from "@/components/ListingStep";
import { localToday } from "@/lib/listing";

export default function AvailabilityStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="availability" lead="You can open and close single days in your calendar at any time.">
      <div className="panel">
        <h2>First day guests can check in</h2>
        <Choices cols label="First check-in" value={data.start} onChange={(start) => update({ start })} options={[{ value: "now", title: "As soon as possible" }, { value: "date", title: "On a specific date" }]} />
        {data.start === "date" && <div className="mt"><Field label="Date"><input className="input sm" type="date" min={localToday()} value={data.startDate} onChange={(e) => update({ startDate: e.target.value })} /></Field></div>}
      </div>
      <div className="panel">
        <h2>How far ahead can guests book?</h2>
        <Segmented label="Months ahead" value={String(data.monthsAhead)} onChange={(v) => update({ monthsAhead: +v })} options={["3", "6", "12", "18"].map((m) => ({ value: m, label: `${m} months` }))} />
      </div>
      <div className="panel"><Counter label="Shortest stay, in nights" min={1} max={30} value={data.minStay} onChange={(minStay) => update({ minStay })} /></div>
    </ListingStep>
  );
}
