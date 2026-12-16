"use client";
import { useNav } from "@/lib/useNav";
import WizardShell from "@/components/WizardShell";
import { useListing } from "@/components/ListingContext";
import { ApartmentArt, HotelArt, HouseArt, TentArt } from "@/components/Icons";

const LABEL = {
  apartment: ["apartment", "apartments"],
  home: ["home", "homes"],
  hotel: ["property", "properties"],
  alternative: ["place", "places"],
} as const;

export default function ConfirmStep() {
  const { pending, go } = useNav();
  const { data, next } = useListing();
  const [one, many] = LABEL[data.propertyType];
  const art = { apartment: <ApartmentArt size={70} />, home: <HouseArt size={90} />, hotel: <HotelArt size={76} />, alternative: <TentArt size={90} /> }[data.propertyType];

  const headline =
    data.count === "one"
      ? `One ${one} where guests can book the entire place`
      : `${data.numProperties} ${many} ${data.sameAddress ? "at the same address" : "at different addresses"}, where guests can book the entire place`;

  return (
    <WizardShell progress={{ current: 0, subSteps: 6, subIndex: 2 }}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">Quick check</p>
          <h1 className="wz-title">Does this sound like your property?</h1>
          <p className="wz-lead">Make sure we&apos;ve understood what you&apos;re listing before we continue.</p>
          <section className="panel confirm">
            <div className="visual"><span className="spark" />{art}</div>
            <div className="body">
              <span className="pill pill-green">You&apos;re listing</span>
              <h2>{headline}</h2>
              <p>You can always change this later from your property settings.</p>
              <div className="btns">
                <button className="btn btn-primary" disabled={pending} onClick={() => go(next("/list-property/channels"))}>Continue {pending && <span className="spin" />}</button>
                <button className="btn btn-ghost" disabled={pending} onClick={() => go("/list-property/count")}>No, I need to make a change</button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </WizardShell>
  );
}
