"use client";
import Link from "next/link";
import { useDraft } from "@/components/hub/HubContext";
import { Card, Chip, Choices, Field, Num, Page, SaveBar, Select, Switch, toggle } from "@/components/hub/ui";
import { plural } from "@/lib/hub";

const FEES = { first: "the first night", half: "50% of the stay", full: "the full stay" };
const PAY = ["Cash", "UPI", "Visa", "Mastercard", "RuPay", "American Express", "Bank transfer"];

export default function ReservationPoliciesPage() {
  const { draft: p, patch, dirty, save, reset } = useDraft("resPolicies");

  return (
    <Page section="Property" title="Reservation policies" lead="What happens when guests cancel, and how they pay you.">
      <Card title="Cancellation" sub={<>This is your standard policy. A <Link href="/pricing/rate-plans">rate plan</Link> can have its own.</>}>
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <Field label="Guests can cancel for free"><Select value={String(p.cancelDays)} onChange={(v) => patch({ cancelDays: +v })} options={[{ value: "-1", label: "Never" }, ...[0, 1, 2, 3, 5, 7, 14, 30].map((n) => ({ value: String(n), label: n === 0 ? "Until the day of arrival" : `Until ${plural(n, "day")} before arrival` }))]} /></Field>
          <Field label="After that, they pay"><Select value={p.cancelFee} onChange={(v) => patch({ cancelFee: v as typeof p.cancelFee })} options={Object.entries(FEES).map(([value, l]) => ({ value, label: l[0].toUpperCase() + l.slice(1) }))} /></Field>
        </div>
        <div className="timeline" style={{ marginBottom: 20 }}>
          {p.cancelDays >= 0 && <div>Booking to {p.cancelDays === 0 ? "day of arrival" : `${plural(p.cancelDays, "day")} before`}<br />Free to cancel</div>}
          <div>{p.cancelDays < 0 ? "Any time after booking" : "From then until arrival"}<br />Pays {FEES[p.cancelFee]}</div>
        </div>
        <Switch label="Protect against accidental bookings" sub="Guests who cancel within 24 hours of booking pay nothing" on={p.grace} onChange={(grace) => patch({ grace })} />
      </Card>
      <Card title="Payment before arrival">
        <Choices cols label="Payment before arrival" value={p.prepay} onChange={(prepay) => patch({ prepay })} options={[{ value: "none", title: "Nothing", text: "Guests pay at the property" }, { value: "deposit", title: "A deposit", text: "Part now, the rest on arrival" }, { value: "full", title: "The full amount", text: "Everything before arrival" }]} />
        {p.prepay === "deposit" && <div className="mt"><Field label="Deposit"><Num min={5} max={90} suffix="%" value={p.deposit} onChange={(deposit) => patch({ deposit })} /></Field></div>}
      </Card>
      <Card title="Ways to pay at the property">
        <div className="row-wrap">{PAY.map((x) => <Chip key={x} on={p.pay.includes(x)} onClick={() => patch({ pay: toggle(p.pay, x) })}>{x}</Chip>)}</div>
      </Card>
      <Card title="Damage deposit">
        <Switch label="Ask for a damage deposit" sub="Collected on arrival and returned after check-out" on={p.damage} onChange={(damage) => patch({ damage })} />
        {p.damage && <div className="mt"><Field label="Amount per stay"><Num prefix="₹" min={1} value={p.damageAmount} onChange={(damageAmount) => patch({ damageAmount })} /></Field></div>}
      </Card>
      <Card title="Guest details to collect">
        <Switch label="Phone number" on={p.needPhone} onChange={(needPhone) => patch({ needPhone })} />
        <Switch label="Home address" on={p.needAddress} onChange={(needAddress) => patch({ needAddress })} />
      </Card>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={!p.pay.length ? "Choose at least one way to pay" : undefined} />
    </Page>
  );
}
