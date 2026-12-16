"use client";
import { Choices, Field, Switch } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";

export default function OwnerStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="owner" lead="We use this for your contract and invoices. Guests don't see it.">
      <div className="panel">
        <Choices cols label="Owner type" value={data.ownerType} onChange={(ownerType) => update({ ownerType })} options={[{ value: "individual", title: "I own it myself" }, { value: "company", title: "A company owns it" }]} />
        <div className="mt">
          {data.ownerType === "company" && <Field label="Company name"><input className="input" autoComplete="organization" value={data.companyName} onChange={(e) => update({ companyName: e.target.value })} /></Field>}
          <Field label={data.ownerType === "company" ? "Full name of the legal representative" : "Your full legal name"}><input className="input" autoComplete="name" value={data.ownerName} onChange={(e) => update({ ownerName: e.target.value })} /></Field>
          <div className="grid-2">
            <Field label="Email"><input className="input" type="email" autoComplete="email" value={data.email} onChange={(e) => update({ email: e.target.value.trim() })} /></Field>
            <Field label="Phone number"><input className="input" type="tel" autoComplete="tel" placeholder="+91" value={data.phone} onChange={(e) => update({ phone: e.target.value })} /></Field>
          </div>
        </div>
      </div>
      <div className="panel">
        <Switch label="Send invoices to the property's address" on={data.billingSame} onChange={(billingSame) => update({ billingSame })} />
        {!data.billingSame && <div className="mt"><Field label="Billing address"><textarea className="input" style={{ minHeight: 80 }} value={data.billingAddress} onChange={(e) => update({ billingAddress: e.target.value })} /></Field></div>}
      </div>
    </ListingStep>
  );
}
