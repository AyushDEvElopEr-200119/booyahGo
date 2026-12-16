"use client";
import { Field, Num, Select, Switch } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";
import { inr, plural } from "@/lib/hub";

export default function RatePlansStep() {
  const { data, update } = useListing();
  const off = (pct: number) => inr(data.price * (1 - pct / 100));
  return (
    <ListingStep path="rate-plans" lead="Choose how guests can cancel, and offer lower prices to those who commit.">
      <div className="panel">
        <h2>Standard rate{data.price > 0 && `, ${inr(data.price)}`}</h2>
        <Field label="Guests can cancel for free">
          <Select value={String(data.cancelDays)} onChange={(v) => update({ cancelDays: +v })} options={[...[0, 1, 5, 14, 30].map((n) => ({ value: String(n), label: n === 0 ? "Until the day of arrival" : `Until ${plural(n, "day")} before arrival` })), { value: "-1", label: "Never" }]} />
        </Field>
        <div className="mt"><Switch label="Protect against accidental bookings" sub="Guests who cancel within 24 hours of booking pay nothing" on={data.grace} onChange={(grace) => update({ grace })} /></div>
      </div>
      <div className="panel">
        <Switch label="Non-refundable rate" sub="A lower price for guests who give up the right to cancel" on={data.nonRefundable} onChange={(nonRefundable) => update({ nonRefundable })} />
        {data.nonRefundable && <div className="mt"><Field label="Discount" hint={data.price ? `Guests pay ${off(data.nonRefundableOff)} a night` : undefined}><Num suffix="%" min={1} max={50} value={data.nonRefundableOff} onChange={(nonRefundableOff) => update({ nonRefundableOff })} /></Field></div>}
      </div>
      <div className="panel">
        <Switch label="Weekly rate" sub="A lower price for stays of 7 nights or more" on={data.weekly} onChange={(weekly) => update({ weekly })} />
        {data.weekly && <div className="mt"><Field label="Discount" hint={data.price ? `Guests pay ${off(data.weeklyOff)} a night` : undefined}><Num suffix="%" min={1} max={50} value={data.weeklyOff} onChange={(weeklyOff) => update({ weeklyOff })} /></Field></div>}
      </div>
    </ListingStep>
  );
}
