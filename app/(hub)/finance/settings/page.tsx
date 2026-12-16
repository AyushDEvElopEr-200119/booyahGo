"use client";
import Link from "next/link";
import { useDraft, useHub } from "@/components/hub/HubContext";
import { Card, Choices, Field, Page, SaveBar, Switch } from "@/components/hub/ui";

export default function FinanceSettingsPage() {
  const { state } = useHub();
  const { draft: f, patch, dirty, save, reset } = useDraft("finance");
  const bad = {
    account: f.account && !/^\d{9,18}$/.test(f.account) ? "Use 9 to 18 digits" : undefined,
    ifsc: f.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifsc) ? "An IFSC looks like ABCD0123456" : undefined,
    upi: f.upi && !/^[\w.-]+@[\w.-]+$/.test(f.upi) ? "A UPI ID looks like name@bank" : undefined,
    email: f.invoiceEmail && !/^\S+@\S+\.\S+$/.test(f.invoiceEmail) ? "Check the email address" : undefined,
  };
  const wrong = (f.method === "bank" ? bad.account || bad.ifsc : bad.upi) || bad.email;
  const tax = state.tax;

  return (
    <Page section="Finance" title="Finance settings" lead="Where we pay you and where we send your invoices.">
      <Card title="How we pay you">
        <Choices cols label="Payout method" value={f.method} onChange={(method) => patch({ method })} options={[{ value: "bank", title: "Bank transfer" }, { value: "upi", title: "UPI" }]} />
        <div className="grid-2 mt">
          <Field label="Account holder"><input className="input" autoComplete="off" value={f.holder} onChange={(e) => patch({ holder: e.target.value })} /></Field>
          {f.method === "bank" ? (
            <>
              <Field label="Bank name"><input className="input" autoComplete="off" value={f.bank} onChange={(e) => patch({ bank: e.target.value })} /></Field>
              <Field label="Account number" error={bad.account}><input className="input" inputMode="numeric" autoComplete="off" value={f.account} onChange={(e) => patch({ account: e.target.value.replace(/\s/g, "") })} /></Field>
              <Field label="IFSC" error={bad.ifsc}><input className="input" autoComplete="off" maxLength={11} value={f.ifsc} onChange={(e) => patch({ ifsc: e.target.value.trim().toUpperCase() })} /></Field>
            </>
          ) : <Field label="UPI ID" error={bad.upi}><input className="input" autoComplete="off" value={f.upi} onChange={(e) => patch({ upi: e.target.value.trim() })} /></Field>}
        </div>
      </Card>
      <Card title="How often we pay you">
        <Choices cols label="Payout frequency" value={f.payout} onChange={(payout) => patch({ payout })} options={[{ value: "monthly", title: "Monthly", text: "By the 15th, for last month's stays" }, { value: "weekly", title: "Weekly", text: "Every Thursday, for last week's stays" }]} />
      </Card>
      <Card title="Invoice details">
        <div className="grid-2">
          <Field label="Business name"><input className="input" value={f.company} onChange={(e) => patch({ company: e.target.value })} /></Field>
          <Field label="Send invoices to" error={bad.email}><input className="input" type="email" placeholder="name@example.com" value={f.invoiceEmail} onChange={(e) => patch({ invoiceEmail: e.target.value })} /></Field>
        </div>
        <div className="mt"><Field label="Billing address"><textarea className="input" style={{ minHeight: 80 }} value={f.address} onChange={(e) => patch({ address: e.target.value })} /></Field></div>
        <p className="muted mt">Tax number: <b style={{ color: "var(--ink)" }}>{tax.registered === "yes" ? tax.number : tax.registered === "no" ? "Not registered" : "Not added"}</b>. <Link href="/property/taxes">Change tax details</Link></p>
      </Card>
      <Card title="Notifications">
        <Switch label="Email me when a payout is sent" on={f.alerts} onChange={(alerts) => patch({ alerts })} />
        <Switch label="Send paper invoices too" on={f.paper} onChange={(paper) => patch({ paper })} />
      </Card>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={wrong} />
    </Page>
  );
}
