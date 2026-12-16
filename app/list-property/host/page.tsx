"use client";
import { Field } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";

export default function HostStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="host" lead="Guests like to know who is welcoming them.">
      <div className="panel">
        <Field label="Your name" hint="Shown on your property page"><input className="input" maxLength={60} value={data.hostName} onChange={(e) => update({ hostName: e.target.value })} /></Field>
        <Field label="About you (optional)" hint={`${data.hostAbout.length} of 600 characters`}><textarea className="input" maxLength={600} placeholder="What do you enjoy about hosting?" value={data.hostAbout} onChange={(e) => update({ hostAbout: e.target.value })} /></Field>
        <Field label="About the neighbourhood (optional)" hint={`${data.neighbourhood.length} of 600 characters`}><textarea className="input" maxLength={600} placeholder="Places to eat, things to see, how to get around" value={data.neighbourhood} onChange={(e) => update({ neighbourhood: e.target.value })} /></Field>
      </div>
    </ListingStep>
  );
}
