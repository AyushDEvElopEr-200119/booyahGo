"use client";
import { useState } from "react";
import { useDraft, useHub } from "@/components/hub/HubContext";
import { Card, Chip, Field, Page, SaveBar, Switch, toggle } from "@/components/hub/ui";
import { CloseIcon } from "@/components/Icons";
import { fmtDate, inr, plural, TODAY } from "@/lib/hub";

const MAX_BLACKOUT = 30;

export default function MobileRatesPage() {
  const { state } = useHub();
  const { draft, patch, dirty, save, reset } = useDraft("mobile");
  const [date, setDate] = useState("");
  const room = state.rooms[0];
  const plans = state.plans.filter((p) => p.active);
  const canAdd = date >= TODAY && !draft.blackout.includes(date) && draft.blackout.length < MAX_BLACKOUT;

  return (
    <Page section="Calendar & pricing" title="Mobile rates" lead="Give guests who book on their phone a lower price.">
      <div className="split">
        <div className="stack">
          <Card><Switch label="Offer a mobile rate" sub={draft.on ? `${draft.discount}% off for guests booking on a phone` : "Guests on a phone see your normal prices"} on={draft.on} onChange={(on) => patch({ on })} /></Card>
          {draft.on && (
            <>
              <Card title="Discount" sub="At least 10% is needed for the mobile label.">
                <label className="row-wrap">
                  <input type="range" min={10} max={40} value={draft.discount} aria-label="Discount percentage" style={{ flex: 1, accentColor: "var(--green-800)", minWidth: 180 }} onChange={(e) => patch({ discount: +e.target.value })} />
                  <b style={{ fontSize: 26, minWidth: 64, textAlign: "right" }}>{draft.discount}%</b>
                </label>
              </Card>
              <Card title="Rate plans" sub="The discount comes off the price of each rate plan you choose.">
                <div className="row-wrap">{plans.map((p) => <Chip key={p.id} on={draft.plans.includes(p.id)} onClick={() => patch({ plans: toggle(draft.plans, p.id) })}>{p.name}</Chip>)}</div>
                {!plans.length && <p className="muted">You have no rate plans on sale.</p>}
              </Card>
              <Card title="Dates without the discount" sub={`Keep full prices on busy nights, up to ${plural(MAX_BLACKOUT, "date")}.`}>
                <div className="row-wrap">
                  <input className="input sm" type="date" aria-label="Date to leave out" min={TODAY} value={date} onChange={(e) => setDate(e.target.value)} />
                  <button className="btn btn-soft btn-sm" disabled={!canAdd} onClick={() => { patch({ blackout: [...draft.blackout, date].sort() }); setDate(""); }}>Add date</button>
                </div>
                {draft.blackout.length > 0 && (
                  <div className="row-wrap mt">{draft.blackout.map((d) => <button key={d} className="chip" aria-label={`Remove ${fmtDate(d)}`} onClick={() => patch({ blackout: draft.blackout.filter((x) => x !== d) })}>{fmtDate(d)} <CloseIcon size={14} /></button>)}</div>
                )}
              </Card>
            </>
          )}
        </div>
        {room && (
          <div className="stick">
            <div className="phone" aria-label="What guests see on their phone">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={state.photos[0]?.url ?? "/property.jpg"} alt="" />
                <div className="in">
                  <b style={{ textTransform: "capitalize" }}>{state.general.name}</b>
                  <p className="muted" style={{ fontSize: 13 }}>{room.name}, 1 night</p>
                  <div className="mt">
                    {draft.on && <span className="pill pill-amber">Mobile rate, {draft.discount}% off</span>}
                    <p>{draft.on && <s>{inr(room.price)} </s>}<span className="now">{inr(room.price * (draft.on ? 1 - draft.discount / 100 : 1))}</span></p>
                  </div>
                </div>
              </div>
            </div>
            <p className="hint" style={{ textAlign: "center", marginTop: 12 }}>What guests see on their phone</p>
          </div>
        )}
      </div>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={draft.on && !draft.plans.length ? "Choose at least one rate plan" : undefined} />
    </Page>
  );
}
