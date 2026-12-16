"use client";
import { useState } from "react";
import { useDraft, useHub } from "@/components/hub/HubContext";
import { Card, Field, Page, SaveBar, Select } from "@/components/hub/ui";
import { PinIcon } from "@/components/Icons";
import { addDays, dayKey, fmtDate, patchDays, plural, range, TODAY, uid } from "@/lib/hub";
import { COUNTRIES, mapEmbedUrl } from "@/lib/places";

const TYPES = ["Hotel", "Guest house", "Apartment", "Holiday home", "Bed and breakfast", "Hostel", "Villa", "Resort"];
const REASONS = ["Renovation", "Seasonal closure", "Personal use", "Other"];

export default function GeneralInfoPage() {
  const { state, set } = useHub();
  const { draft: g, patch, dirty, save, reset } = useDraft("general");
  const [c, setC] = useState({ from: "", to: "", reason: REASONS[0] });
  const live = state.general;

  // Status changes apply right away; keep the form draft in step so they don't show as unsaved.
  function status(p: { confirmed?: boolean; open?: boolean }, toast: string) {
    set("general", (x) => ({ ...x, ...p }), toast);
    patch(p);
  }
  const okDates = c.from >= TODAY && c.to >= c.from && c.to <= addDays(TODAY, 730);
  const overlaps = state.closures.some((x) => c.from <= x.to && c.to >= x.from);
  const keys = (x: { from: string; to: string }) => state.rooms.flatMap((r) => range(x.from, x.to).map((d) => dayKey(r.id, d)));

  function close() {
    set("closures", (l) => [...l, { id: uid(), ...c }].sort((a, b) => a.from.localeCompare(b.from)), "Closure added");
    set("days", (d) => patchDays(d, keys(c), { open: false }));
    setC({ from: "", to: "", reason: REASONS[0] });
  }
  const problem = !g.name.trim() ? "Enter a property name" : g.email && !/^\S+@\S+\.\S+$/.test(g.email) ? "Check the email address" : undefined;

  return (
    <Page section="Property" title="General info & property status" lead="Your property's name, address and whether guests can book it.">
      <Card
        title="Property status"
        aside={<span className={`pill ${live.open ? "pill-green" : "pill-amber"}`}><span className="dot-status" /> {live.open ? "Open for bookings" : live.confirmed ? "Closed" : "Not open yet"}</span>}
      >
        {!live.confirmed ? (
          <>
            <p className="muted" style={{ marginBottom: 14 }}>Check that the pin is in the right place, then confirm it to open your property.</p>
            <div className="hub-map"><iframe title="Property location" src={mapEmbedUrl(live.lat, live.lon, 14)} loading="lazy" /></div>
            <div className="row-wrap mt">
              <PinIcon /><b>{live.street}, {live.postcode} {live.city}, {live.country}</b>
              <button className="btn btn-primary btn-sm" style={{ marginLeft: "auto" }} onClick={() => status({ confirmed: true }, "Location confirmed")}>Confirm location</button>
            </div>
          </>
        ) : (
          <div className="row-wrap">
            <p className="muted" style={{ flex: "1 1 260px" }}>{live.open ? "Guests can find and book your property." : "Your location is confirmed. Open your property when you are ready for bookings."}</p>
            {live.open
              ? <button className="btn btn-ghost btn-sm" onClick={() => status({ open: false }, "Property closed to new bookings")}>Close property</button>
              : <button className="btn btn-primary btn-sm" onClick={() => status({ open: true }, "Your property is open")}>Open property</button>}
          </div>
        )}
      </Card>

      <Card title="Property details">
        <div className="grid-2">
          <Field label="Property name"><input className="input" maxLength={80} value={g.name} onChange={(e) => patch({ name: e.target.value })} /></Field>
          <Field label="Property type"><Select value={g.type} onChange={(type) => patch({ type })} options={TYPES} /></Field>
          <Field label="Phone number" hint="Shared with guests after they book"><input className="input" type="tel" value={g.phone} placeholder="+91" onChange={(e) => patch({ phone: e.target.value })} /></Field>
          <Field label="Email for reservations"><input className="input" type="email" value={g.email} onChange={(e) => patch({ email: e.target.value })} /></Field>
        </div>
      </Card>

      <Card title="Address">
        <Field label="Street or area"><input className="input" value={g.street} onChange={(e) => patch({ street: e.target.value })} /></Field>
        <div className="grid-3">
          <Field label="City"><input className="input" value={g.city} onChange={(e) => patch({ city: e.target.value })} /></Field>
          <Field label="Postcode"><input className="input" value={g.postcode} onChange={(e) => patch({ postcode: e.target.value })} /></Field>
          <Field label="Country"><Select value={g.country} onChange={(country) => patch({ country })} options={COUNTRIES} /></Field>
        </div>
      </Card>

      <Card title="Temporary closures" sub="Close every room for a while, for example during building work.">
        <div className="row-wrap" style={{ alignItems: "flex-end" }}>
          <div><Field label="From"><input className="input sm" type="date" min={TODAY} value={c.from} onChange={(e) => setC({ ...c, from: e.target.value })} /></Field></div>
          <div><Field label="Last closed night"><input className="input sm" type="date" min={c.from || TODAY} value={c.to} onChange={(e) => setC({ ...c, to: e.target.value })} /></Field></div>
          <div><Field label="Reason"><Select small value={c.reason} onChange={(reason) => setC({ ...c, reason })} options={REASONS} /></Field></div>
          <button className="btn btn-soft btn-sm" disabled={!okDates || overlaps} onClick={close}>Add closure</button>
        </div>
        {okDates && overlaps && <p className="error-text" style={{ marginTop: 10 }}>These dates overlap a closure you already added.</p>}
        {state.closures.map((x) => (
          <div key={x.id} className="taskrow">
            <div className="grow"><b>{fmtDate(x.from)} to {fmtDate(x.to)}</b><small>{x.reason}, {plural(range(x.from, x.to).length, "night")}</small></div>
            <button className="link-btn danger" onClick={() => {
              set("closures", (l) => l.filter((y) => y.id !== x.id), "Closure removed, rooms reopened");
              set("days", (d) => patchDays(d, keys(x), { open: true }));
            }}>Remove</button>
          </div>
        ))}
      </Card>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={problem} />
    </Page>
  );
}
