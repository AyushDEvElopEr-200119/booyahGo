"use client";
import { useRouter } from "next/navigation";
import WizardShell from "@/components/WizardShell";
import OptionCard from "@/components/OptionCard";
import WizardActions from "@/components/WizardActions";
import { useListing } from "@/components/ListingContext";
import { HouseArt, MultiHouseArt, MultiPinArt, PinArt } from "@/components/Icons";

const NOUN: Record<string, string> = { apartment: "apartments", home: "homes", hotel: "properties", alternative: "places" };

export default function CountStep() {
  const router = useRouter();
  const { data, update, next } = useListing();
  const noun = NOUN[data.propertyType];
  const single = noun === "properties" ? "property" : noun.slice(0, -1);
  const n = data.numProperties;
  const invalid = data.count === "multiple" && (!n || n < 2);

  return (
    <WizardShell progress={{ current: 0, subSteps: 6, subIndex: 1 }}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">Your property</p>
          <h1 className="wz-title">How many {noun} are you listing?</h1>
          <p className="wz-lead">This helps us set up the right listing structure for you.</p>

          <div className="opts two" role="radiogroup">
            <OptionCard selected={data.count === "one"} onSelect={() => update({ count: "one" })} icon={<HouseArt size={40} />}>
              One {single}
            </OptionCard>
            <OptionCard selected={data.count === "multiple"} onSelect={() => update({ count: "multiple" })} icon={<MultiHouseArt size={44} />}>
              Multiple {noun}
            </OptionCard>
          </div>

          {data.count === "multiple" && (
            <>
              <p className="section-q">Are these properties in the same address or building?</p>
              <div className="opts" role="radiogroup">
                <OptionCard selected={data.sameAddress} onSelect={() => update({ sameAddress: true })} icon={<PinArt size={38} />}>
                  Yes, these {noun} are at the same address or building
                </OptionCard>
                <OptionCard selected={!data.sameAddress} onSelect={() => update({ sameAddress: false })} icon={<MultiPinArt size={44} />}>
                  No, these {noun} are at different addresses or buildings
                </OptionCard>
              </div>
              <p className="section-q">Number of properties</p>
              <div className="stepper-input">
                <button type="button" aria-label="Decrease" disabled={n <= 2} onClick={() => update({ numProperties: Math.max(2, n - 1) })}>−</button>
                <input aria-label="Number of properties" type="number" min={2} value={n || ""} onChange={(e) => update({ numProperties: parseInt(e.target.value, 10) || 0 })} />
                <button type="button" aria-label="Increase" onClick={() => update({ numProperties: (n || 1) + 1 })}>+</button>
              </div>
              {invalid && <p className="error-text" style={{ marginTop: 8 }}>Enter 2 or more</p>}
            </>
          )}
          <div className="spacer-lg" />
        </div>
        <WizardActions back="/list-property" disabled={invalid} onContinue={() => router.push(next("/list-property/confirm"))} />
      </main>
    </WizardShell>
  );
}
