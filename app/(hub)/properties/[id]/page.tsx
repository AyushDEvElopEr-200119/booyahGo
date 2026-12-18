"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Empty, Modal, Page } from "@/components/hub/ui";
import { CheckIcon, ChevronLeft, ChevronRight, CloseIcon, HomeIcon, ImageIcon, InfoIcon, ListIcon, LockIcon, PinIcon, UserIcon } from "@/components/Icons";
import { COMMISSION, fmtDate, inr, plural } from "@/lib/hub";
import { bedCount, summary } from "@/lib/listing";
import { mapEmbedUrl } from "@/lib/places";
import { loadPhotos, loadProperties, removeProperty, type AddedProperty } from "@/lib/properties";

function Section({ title, icon, aside, children }: { title: string; icon: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="pd-sec">
      <div className="pd-sec-head"><span className="pd-ic" aria-hidden>{icon}</span><h2>{title}</h2>{aside}</div>
      {children}
    </section>
  );
}

export default function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useHub();
  const [p, setP] = useState<AddedProperty | null | undefined>(undefined); // undefined while loading
  const [photos, setPhotos] = useState<string[]>([]);
  const [big, setBig] = useState<number | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    let live = true;
    const found = loadProperties().find((x) => x.id === id) ?? null;
    setP(found);
    if (found) loadPhotos(id).then((l) => live && setPhotos(l.length ? l : found.photo ? [found.photo] : []));
    return () => { live = false; };
  }, [id]);

  const back = <Link href="/properties" className="btn btn-ghost btn-sm"><ChevronLeft size={16} /> My properties</Link>;
  if (p === undefined) return <Page section="My properties" title="Property details" lead="Loading" actions={back}>{null}</Page>;
  if (!p) return (
    <Page section="My properties" title="Property not found" lead="It may have been removed, or added in a different browser." actions={back}>
      <Card><Empty title="Nothing to show here" text="Open My properties to see the ones saved in this browser." /></Card>
    </Page>
  );

  const a = p.place;
  const l = p.listing; // missing on properties added before the form had every step
  const safeUrl = p.listingUrl && /^https?:\/\//i.test(p.listingUrl);
  const sections = l ? summary(l, p.photoCount) : [];
  const text = Object.fromEntries(sections.flatMap((s) => s.rows.map(([k, v]) => [k, v])));
  const pick = (...keys: string[]) => keys.map((k): [string, React.ReactNode] => [k, text[k]]);
  const rows = (list: [string, React.ReactNode][]) => <dl className="pd-rows">{list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  const off = (pct: number) => inr((l?.price ?? 0) * (1 - pct / 100));

  const facts: [React.ReactNode, string][] = l ? [
    [l.guests, l.guests === 1 ? "guest" : "guests"],
    [l.bedrooms.length, l.bedrooms.length === 1 ? "bedroom" : "bedrooms"],
    [bedCount(l), bedCount(l) === 1 ? "bed" : "beds"],
    [l.bathrooms, l.bathrooms === 1 ? "bathroom" : "bathrooms"],
    ...(l.size ? [[l.size, "m²"] as [React.ReactNode, string]] : []),
  ] : [];
  const rules: [string, boolean, string][] = l ? [
    ["Children", l.children, text["Children"]],
    ["Pets", l.pets !== "no", text["Pets"]],
    ["Smoking", l.smoking, text["Smoking"]],
    ["Parties and events", l.parties, text["Parties and events"]],
  ] : [];
  const missing = l ? [!l.size && "size", !l.hostAbout && "about the host", !l.neighbourhood && "about the neighbourhood"].filter(Boolean) : [];
  const shown = photos.length >= 5 ? 5 : photos.length >= 3 ? 3 : photos.length;

  return (
    <Page section="My properties" title={p.name} lead={p.address} actions={back}>
      {photos.length > 0 && (
        <div className="pd-photos" data-n={shown}>
          {photos.slice(0, shown).map((src, i) => (
            <button key={i} aria-label={`Open photo ${i + 1} of ${photos.length}`} onClick={() => setBig(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" />
            </button>
          ))}
          <button className="btn btn-sm pd-all" onClick={() => setBig(0)}><ImageIcon size={16} />{photos.length === 1 ? "View photo" : `Show all ${photos.length} photos`}</button>
        </div>
      )}

      <div className="pd">
        <div className="pd-main">
          <section className="pd-sec pd-intro">
            <span className="eyebrow">Overview</span>
            <h2 className="pd-lead">{p.type}{a?.city ? ` in ${a.city}` : ""}{p.units > 1 ? `, ${p.units} properties` : ""}</h2>
            {facts.length > 0 && <ul className="pd-facts">{facts.map(([n, label]) => <li key={label}><b>{n}</b> {label}</li>)}</ul>}
            {l?.description && <p className="pd-text">{l.description}</p>}
          </section>

          {l && (
            <>
              <Section title="Where guests sleep" icon={<HomeIcon size={18} />}>
                <ul className="pd-beds">
                  {l.bedrooms.map((_, i) => (
                    <li key={i}><span className="pd-bed-n">{i + 1}</span><b>Bedroom {i + 1}</b>{text[`Bedroom ${i + 1}`].split(", ").map((t) => <span key={t}>{t}</span>)}</li>
                  ))}
                </ul>
              </Section>

              <Section title="Facilities" icon={<ListIcon size={18} />}>
                <ul className="pd-ticks">{l.facilities.map((f) => <li key={f}><CheckIcon size={16} />{f}</li>)}</ul>
                {rows(pick("Breakfast", "Parking"))}
              </Section>

              <Section title="House rules" icon={<InfoIcon size={18} />}>
                <div className="pd-times">
                  <div><span>Check-in</span><b>{l.inFrom} to {l.inTo}</b></div>
                  <div><span>Check-out</span><b>{l.outFrom} to {l.outTo}</b></div>
                </div>
                <ul className="pd-rules">
                  {rules.map(([k, ok, v]) => <li key={k} className={ok ? "yes" : ""}>{ok ? <CheckIcon size={16} /> : <CloseIcon size={16} />}<b>{k}</b><span>{v}</span></li>)}
                </ul>
              </Section>

              <Section title={`Hosted by ${l.hostName}`} icon={<UserIcon size={18} />}>
                {l.hostAbout && <p className="pd-text">{l.hostAbout}</p>}
                <p>Speaks {l.languages.join(", ")}</p>
              </Section>
            </>
          )}

          <Section title="Location" icon={<PinIcon size={18} />}>
            <p className="pd-addr"><PinIcon size={18} /> <span>{p.address}</span></p>
            {l?.neighbourhood && <p className="pd-text">{l.neighbourhood}</p>}
            {a && <div className="hub-map"><iframe title="Property location" src={mapEmbedUrl(a.lat, a.lon, 14)} loading="lazy" /></div>}
          </Section>
        </div>

        <aside className="pd-side">
          <div className="pd-price">
            <div className="pd-price-top">
              <span className="pd-status"><span className="dot-status" /> Not open yet</span>
              {l && <p className="pd-amount"><b>{inr(l.price)}</b> per night</p>}
              {l && <p className="pd-earn">You earn {inr(l.price * (1 - COMMISSION))} after {COMMISSION * 100}% commission</p>}
            </div>
            {l && (
              <>
                {rows([
                  ["Non-refundable", l.nonRefundable ? `${off(l.nonRefundableOff)} (${l.nonRefundableOff}% off)` : "Not offered"],
                  ["7 nights or more", l.weekly ? `${off(l.weeklyOff)} (${l.weeklyOff}% off)` : "No discount"],
                  ...pick("Cancellation", "Accidental bookings", "First stay", "Open for bookings", "Minimum stay"),
                ])}
              </>
            )}
            {!l && rows([["Languages", p.languages.join(", ") || "None added"]])}
          </div>
        </aside>
      </div>

      <section className="pd-private">
        <div className="pd-sec-head"><span className="pd-ic" aria-hidden><LockIcon size={18} /></span><h2>Your records</h2><span className="pd-private-tag">Guests don&apos;t see this</span></div>
        <div className="pd-cols">
          {l && <div><h3>Owner and legal</h3>{rows(pick("Owner", "Email", "Phone", "Billing address", "Tax registered", "Licence", "Agreement"))}</div>}
          <div>
            <h3>Listing</h3>
            {rows([
              ["Property ID", p.id],
              ["Added on", fmtDate(p.addedOn)],
              ["How many", p.units === 1 ? "One" : `${p.units}${p.sameAddress === undefined ? "" : p.sameAddress ? ", at the same address" : ", at different addresses"}`],
              ["Listed elsewhere", p.otherSites.join(", ") || "No"],
              ...(p.listingUrl ? [["Listing link", safeUrl ? <a key="u" href={p.listingUrl} target="_blank" rel="noreferrer">{p.listingUrl}</a> : p.listingUrl] as [string, React.ReactNode]] : []),
              ["Channel manager", p.channelManager ? "Yes" : "No"],
            ])}
          </div>
        </div>
        <div className="pd-foot">
          <p className="muted">{missing.length > 0 && `Optional details you left out: ${missing.join(", ")}.`}</p>
          <button className="btn btn-ghost btn-sm danger" onClick={() => setRemoving(true)}>Remove property</button>
        </div>
      </section>

      {big !== null && (
        <Modal title={`Photo ${big + 1} of ${photos.length}`} onClose={() => setBig(null)} footer={photos.length > 1 && (
          <>
            <button className="sq" aria-label="Previous photo" disabled={big === 0} onClick={() => setBig(big - 1)}><ChevronLeft /></button>
            <button className="sq" aria-label="Next photo" disabled={big === photos.length - 1} onClick={() => setBig(big + 1)}><ChevronRight /></button>
          </>
        )}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[big]} alt={`${p.name}, photo ${big + 1}`} style={{ width: "100%", maxHeight: "60vh", objectFit: "contain", display: "block", borderRadius: 12 }} />
        </Modal>
      )}
      {removing && (
        <Modal title={`Remove ${p.name}?`} onClose={() => setRemoving(false)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setRemoving(false)}>Keep it</button><button className="btn btn-primary btn-sm" onClick={() => { removeProperty(p.id); toast("Property removed"); router.push("/properties"); }}>Remove property</button></>
        }>
          <p>You would need to add it again to get it back.</p>
        </Modal>
      )}
    </Page>
  );
}
