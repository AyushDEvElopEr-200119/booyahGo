"use client";
import { useDraft, useHub } from "@/components/hub/HubContext";
import { Card, Field, Num, Page, SaveBar, Select, Switch, Table } from "@/components/hub/ui";
import { inr, plural, type GuestPricing } from "@/lib/hub";

export default function PerGuestPage() {
  const { state } = useHub();
  const rates = useDraft("guestPricing");
  const kids = useDraft("childRates");

  const priceFor = (g: GuestPricing, price: number, n: number) => price + (n < g.base ? -(g.base - n) * g.less : (n - g.base) * g.more);
  const broken = state.rooms.some((r) => { const g = rates.draft[r.id]; return g?.on && priceFor(g, r.price, 1) <= 0; });

  return (
    <Page section="Calendar & pricing" title="Pricing per guest" lead="Charge less when fewer people stay in a room, and more when extra guests join.">
      {state.rooms.map((r) => {
        const g = rates.draft[r.id] ?? { on: false, base: r.guests, less: 0, more: 0 };
        const base = Math.min(g.base, r.guests);
        const up = (p: Partial<GuestPricing>) => rates.patch({ [r.id]: { ...g, base, ...p } });
        return (
          <Card key={r.id} title={r.name} sub={`Sleeps ${r.guests}, standard price ${inr(r.price)}`} aside={<Switch hideLabel label={`Price per guest for ${r.name}`} on={g.on} onChange={(on) => up({ on })} />}>
            {!g.on ? <p className="muted">Every booking pays {inr(r.price)}, however many guests stay.</p> : r.guests === 1 ? <p className="muted">This room sleeps one guest, so there is only one price.</p> : (
              <div className="split">
                <div className="grid-3">
                  <Field label="Standard price is for"><Select value={String(base)} onChange={(v) => up({ base: +v })} options={Array.from({ length: r.guests }, (_, i) => ({ value: String(i + 1), label: plural(i + 1, "guest") }))} /></Field>
                  {base > 1 && <Field label="Take off per guest fewer"><Num prefix="₹" value={g.less} onChange={(less) => up({ less })} /></Field>}
                  {base < r.guests && <Field label="Add per extra guest"><Num prefix="₹" value={g.more} onChange={(more) => up({ more })} /></Field>}
                </div>
                <Table>
                  <thead><tr><th>Guests</th><th className="r">Price per night</th></tr></thead>
                  <tbody>
                    {Array.from({ length: r.guests }, (_, i) => i + 1).map((n) => {
                      const p = priceFor({ ...g, base }, r.price, n);
                      return <tr key={n}><td>{plural(n, "guest")}{n === base && <small>Standard price</small>}</td><td className={`r ${p <= 0 ? "danger" : ""}`}><b>{inr(p)}</b></td></tr>;
                    })}
                  </tbody>
                </Table>
              </div>
            )}
          </Card>
        );
      })}

      <Card title="Children's prices" sub="Charge children less than adults." aside={<Switch hideLabel label="Children's prices" on={kids.draft.on} onChange={(on) => kids.patch({ on })} />}>
        {kids.draft.on ? (
          <>
            <div className="grid-2">
              <Field label="Children stay free up to age"><Num max={17} suffix="years" value={kids.draft.freeUnder} onChange={(freeUnder) => kids.patch({ freeUnder })} /></Field>
              <Field label="Price per older child, per night"><Num prefix="₹" value={kids.draft.amount} onChange={(amount) => kids.patch({ amount })} /></Field>
            </div>
            <p className="muted mt">Children aged 0 to {kids.draft.freeUnder} stay free.{kids.draft.freeUnder < 17 && ` Children aged ${kids.draft.freeUnder + 1} to 17 pay ${inr(kids.draft.amount)} a night.`}</p>
          </>
        ) : <p className="muted">Children count as adults.</p>}
      </Card>

      <SaveBar
        dirty={rates.dirty || kids.dirty} problem={broken ? "A price has dropped to zero or below. Lower the discount." : undefined}
        onSave={() => { rates.save(); kids.save(); }} onReset={() => { rates.reset(); kids.reset(); }}
      />
    </Page>
  );
}
