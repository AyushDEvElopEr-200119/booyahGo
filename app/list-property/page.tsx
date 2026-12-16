"use client";
import Link from "next/link";
import { useState } from "react";
import { useNav } from "@/lib/useNav";
import WizardShell from "@/components/WizardShell";
import { useListing, type Listing } from "@/components/ListingContext";
import { ApartmentArt, ChevronRight, HotelArt, HouseArt, QuickIcon, TentArt } from "@/components/Icons";
import { BRAND } from "@/lib/brand";

const TYPES: { type: Listing["propertyType"]; title: string; desc: string; art: React.ReactNode; featured?: boolean }[] = [
  { type: "apartment", title: "Apartment", desc: "Furnished and self-catering accommodation, where guests rent the entire place.", art: <ApartmentArt size={36} />, featured: true },
  { type: "home", title: "Homes", desc: "Properties like apartments, holiday homes, villas, etc.", art: <HouseArt size={44} /> },
  { type: "hotel", title: "Hotel, B&Bs, and more", desc: "Properties like hotels, B&Bs, guest houses, hostels, aparthotels, etc.", art: <HotelArt size={38} /> },
  { type: "alternative", title: "Alternative places", desc: "Properties like boats, campsites, luxury tents, etc.", art: <TentArt size={44} /> },
];

export default function ChooseType() {
  const { pending, go } = useNav();
  const [picked, setPicked] = useState<string | null>(null);
  const { update, next, resume, reset } = useListing();
  const pick = (t: Listing["propertyType"]) => { setPicked(t); update({ propertyType: t }); go(next("/list-property/count")); };

  return (
    <WizardShell progress={{ current: 0, subSteps: 6, subIndex: 0 }}>
      <main className="wz-body">
        <div className="wz-inner wide">
          <p className="eyebrow">Let&apos;s get started</p>
          <h1 className="wz-title">List your property on {BRAND} and start welcoming guests in no time!</h1>
          <p className="wz-lead">To get started, choose the type of property you want to list on {BRAND}.</p>
          {resume && (
            <div className="notice draft-note">
              <span>You have an unfinished property.</span>
              <Link href={resume} className="btn btn-primary btn-sm">Continue where you left off</Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Start again</button>
            </div>
          )}
          <div className="types">
            {TYPES.map((t) => (
              <button key={t.type} type="button" className={`type ${t.featured ? "featured" : ""}`} onClick={() => pick(t.type)} disabled={pending}>
                {t.featured && <span className="quick"><QuickIcon size={13} /> Quick start</span>}
                <span className="art">{t.art}</span>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
                <span className="go">List your property {pending && picked === t.type ? <span className="spin" /> : <ChevronRight size={16} />}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="spacer-lg" />
      </main>
    </WizardShell>
  );
}
