"use client";
import Checkbox from "@/components/Checkbox";
import { Choices, Field } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";
import { BRAND } from "@/lib/brand";

const YES_NO = [{ value: "yes" as const, title: "Yes" }, { value: "no" as const, title: "No" }];

export default function AgreementStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="agreement" lead="The last details we need before you review your property.">
      <div className="panel">
        <h2>Are you registered for VAT or GST?</h2>
        <Choices<"" | "yes" | "no"> cols label="Tax registration" value={data.taxRegistered} onChange={(taxRegistered) => update({ taxRegistered })} options={YES_NO} />
        {data.taxRegistered === "yes" && <div className="mt"><Field label="VAT or GST number"><input className="input" maxLength={15} value={data.taxNumber} onChange={(e) => update({ taxNumber: e.target.value.toUpperCase() })} /></Field></div>}
      </div>
      <div className="panel">
        <h2>Do you have a licence or registration to rent out this property?</h2>
        <Choices<"" | "yes" | "no"> cols label="Licence" value={data.licence} onChange={(licence) => update({ licence })} options={YES_NO} />
        {data.licence === "yes" && <div className="mt"><Field label="Licence or registration number"><input className="input" maxLength={40} value={data.licenceNumber} onChange={(e) => update({ licenceNumber: e.target.value })} /></Field></div>}
        {data.licence === "no" && <p className="hint" style={{ marginTop: 12 }}>Some places require one. Check the rules where your property is before you accept guests.</p>}
      </div>
      <div className="panel">
        <h2>Agreement</h2>
        <Checkbox checked={data.certify} onChange={(certify) => update({ certify })} label="This is a real accommodation business, and I have all the permissions it needs." />
        <Checkbox checked={data.terms} onChange={(terms) => update({ terms })} label={`I have read and accept ${BRAND}'s terms and privacy statement.`} />
        <p className="hint"><a href="#">Read the terms</a> and <a href="/privacy" target="_blank">privacy statement</a></p>
      </div>
    </ListingStep>
  );
}
