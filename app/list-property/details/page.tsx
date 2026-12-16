"use client";
import { Field } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";

export default function DetailsStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="details" lead="This is the first thing guests read. Pick a name that is easy to remember.">
      <div className="panel">
        <Field label="Property name" hint={`${data.name.length} of 80 characters. Leave out your street address and phone number.`}>
          <input className="input" maxLength={80} placeholder="For example, Lakeview Apartment" value={data.name} onChange={(e) => update({ name: e.target.value })} />
        </Field>
        <Field label="Description" hint={`${data.description.length} of 1000 characters. Write at least 30.`}>
          <textarea className="input" style={{ minHeight: 160 }} maxLength={1000} placeholder="What makes your place special? What is nearby?" value={data.description} onChange={(e) => update({ description: e.target.value })} />
        </Field>
      </div>
    </ListingStep>
  );
}
