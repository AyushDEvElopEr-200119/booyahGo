"use client";
import Link from "next/link";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Field, Page } from "@/components/hub/ui";
import { plural } from "@/lib/hub";

const join = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const low = (l: string[]) => l.map((x) => (/^(Wi-Fi|CCTV|Free Wi-Fi|Flat-screen TV)/.test(x) ? x.replace(/^Free|^Flat/, (m) => m.toLowerCase()) : x.toLowerCase()));

/** Descriptions are written from the property's own details, so they are always up to date. */
export default function DescriptionsPage() {
  const { state, toast } = useHub();
  const { general: g, policies: p, resPolicies: rp, rooms, facilities, profile } = state;
  const [note, setNote] = useState("");
  const name = g.name.charAt(0).toUpperCase() + g.name.slice(1);
  const kind = g.type.toLowerCase();

  const sections = [
    { title: "Your property", href: "/property/general-info", text: [
      `${name} is ${/^[aeiou]/.test(kind) ? "an" : "a"} ${kind} in ${g.street}, ${g.city}, with ${plural(rooms.reduce((a, r) => a + r.units, 0), "room")}.`,
      facilities.length ? `Guests can use ${join(low(facilities))}.` : "",
    ] },
    { title: "House rules", href: "/property/policies", text: [
      `Check-in is from ${p.inFrom} to ${p.inTo}, and check-out is from ${p.outFrom} to ${p.outTo}.`,
      `${p.children ? "Children are welcome." : "The property is for adults only."} ${p.pets === "yes" ? "Pets are allowed." : p.pets === "request" ? "Pets are allowed on request." : "Pets are not allowed."} ${p.smoking ? "Smoking is allowed." : "Smoking is not allowed."}${p.quiet ? ` Quiet hours are from ${p.quietFrom} to ${p.quietTo}.` : ""}`,
    ] },
    { title: "Booking and payment", href: "/property/reservation-policies", text: [
      `${rp.cancelDays < 0 ? "Bookings can't be cancelled for free." : rp.cancelDays === 0 ? "Guests can cancel for free until the day of arrival." : `Guests can cancel for free until ${plural(rp.cancelDays, "day")} before arrival.`} The property accepts ${join(rp.pay)}.`,
    ] },
  ];

  return (
    <Page section="Property" title="View your descriptions" lead="This is what guests read. We write it from the details you enter, so change the details to change the text.">
      {sections.map((s) => (
        <Card key={s.title} title={s.title} aside={<Link href={s.href} className="btn btn-ghost btn-sm" aria-label={`Edit details for ${s.title}`}>Edit details</Link>}>
          <div className="prose">{s.text.filter(Boolean).map((t) => <p key={t}>{t}</p>)}</div>
        </Card>
      ))}
      <Card title="Your rooms" aside={<Link href="/property/rooms" className="btn btn-ghost btn-sm" aria-label="Edit room details">Edit details</Link>}>
        <div className="prose">
          {!rooms.length && <p className="muted">You have not added any rooms.</p>}
          {rooms.map((r) => (
            <p key={r.id}><b>{r.name}</b><br />
              This {r.size} m² {r.type.toLowerCase()} sleeps {plural(r.guests, "guest")} and has {join(r.beds.map((b) => `${b.count} ${b.type.toLowerCase()}${b.count > 1 ? "s" : ""}`))} and a {r.bath.toLowerCase()} bathroom.{r.amenities.length > 0 && ` It comes with ${join(low(r.amenities))}.`}
            </p>
          ))}
        </div>
      </Card>
      {profile.show && profile.name && (
        <Card title={`Your host, ${profile.name}`} aside={<Link href="/property/profile" className="btn btn-ghost btn-sm" aria-label="Edit your profile">Edit details</Link>}>
          <div className="prose"><p>{profile.about || "No introduction yet."}</p></div>
        </Card>
      )}
      <Card title="Spotted a mistake?" sub="Tell us what the text gets wrong.">
        <Field label="Your message"><textarea className="input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <button className="btn btn-primary btn-sm mt" disabled={note.trim().length < 5} onClick={() => { setNote(""); toast("Thanks for telling us"); }}>Send message</button>
      </Card>
    </Page>
  );
}
