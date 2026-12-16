"use client";
import { useState } from "react";
import { useDraft, useHub } from "@/components/hub/HubContext";
import { Card, Choices, Empty, Field, Modal, Num, Page, SaveBar, Segmented, Select, Table } from "@/components/hub/ui";
import { inr, uid, type Charge } from "@/lib/hub";

const TYPES: { value: Charge["type"]; label: string }[] = [
  { value: "percent", label: "% of the price" }, { value: "stay", label: "per stay" }, { value: "night", label: "per night" }, { value: "person-night", label: "per person, per night" },
];
const show = (c: Charge) => (c.type === "percent" ? `${c.amount}% of the price` : `${inr(c.amount)} ${TYPES.find((t) => t.value === c.type)!.label}`);

export default function TaxesPage() {
  const { state, set } = useHub();
  const { draft, patch, dirty, save, reset } = useDraft("tax");
  const [edit, setEdit] = useState<Charge | null>(null);
  const isNew = edit && !state.charges.some((c) => c.id === edit.id);

  // Example stay: first room, 2 nights, 2 guests.
  const room = state.rooms[0];
  const stay = (room?.price ?? 3000) * 2;
  const value = (c: Charge) => (c.type === "percent" ? (stay * c.amount) / 100 : c.type === "stay" ? c.amount : c.type === "night" ? c.amount * 2 : c.amount * 4);
  const extra = state.charges.filter((c) => !c.included);

  const number = draft.number.trim().toUpperCase();
  const badNumber = draft.registered === "yes" && !/^[0-9A-Z]{8,15}$/.test(number);

  return (
    <Page section="Property" title="VAT/tax/charges" lead="Tell us how you are taxed, and which charges guests pay on top of the room.">
      <Card title="Tax registration" sub="Used on your invoices.">
        <div className="field">
          <span className="label">Are you registered for VAT or GST?</span>
          <Choices cols label="Tax registration" value={draft.registered} onChange={(registered) => patch({ registered })} options={[{ value: "yes", title: "Yes, I'm registered" }, { value: "no", title: "No, I'm not registered" }]} />
        </div>
        {draft.registered === "yes" && (
          <div className="grid-2">
            <Field label="VAT or GST number" error={draft.number && badNumber ? "Use 8 to 15 letters and numbers" : undefined}><input className="input" value={draft.number} maxLength={15} onChange={(e) => patch({ number: e.target.value })} /></Field>
            <Field label="Registered business name"><input className="input" value={draft.legalName} onChange={(e) => patch({ legalName: e.target.value })} /></Field>
          </div>
        )}
      </Card>

      <div className="split">
        <Card title="Taxes and charges" aside={<button className="btn btn-soft btn-sm" onClick={() => setEdit({ id: uid(), name: "", type: "stay", amount: 0, included: false })}>Add charge</button>}>
          {!state.charges.length ? <Empty title="No charges" text="Guests pay only the room price." /> : (
            <Table>
              <thead><tr><th>Name</th><th>Amount</th><th>In the room price?</th><th /></tr></thead>
              <tbody>
                {state.charges.map((c) => (
                  <tr key={c.id}>
                    <td><b>{c.name}</b></td><td>{show(c)}</td>
                    <td><span className={`pill ${c.included ? "pill-green" : "pill-amber"}`}>{c.included ? "Included" : "Added on top"}</span></td>
                    <td className="r">
                      <button className="link-btn" aria-label={`Edit ${c.name}`} onClick={() => setEdit(c)}>Edit</button>{" "}
                      <button className="link-btn danger" style={{ marginLeft: 12 }} aria-label={`Remove ${c.name}`} onClick={() => set("charges", (l) => l.filter((x) => x.id !== c.id), `${c.name} removed`)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
        <Card title="What a guest pays" sub="Example: 2 nights for 2 guests">
          <Table>
            <tbody>
              <tr><td>{room?.name ?? "Room"}</td><td className="r">{inr(stay)}</td></tr>
              {extra.map((c) => <tr key={c.id}><td>{c.name}</td><td className="r">{inr(value(c))}</td></tr>)}
            </tbody>
            <tfoot><tr><td>Total</td><td className="r">{inr(stay + extra.reduce((a, c) => a + value(c), 0))}</td></tr></tfoot>
          </Table>
        </Card>
      </div>

      {edit && (
        <Modal title={isNew ? "Add charge" : "Edit charge"} onClose={() => setEdit(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>Cancel</button><button className="btn btn-primary btn-sm" disabled={!edit.name.trim() || edit.amount <= 0 || (edit.type === "percent" && edit.amount > 100)} onClick={() => {
            set("charges", (l) => (isNew ? [...l, edit] : l.map((x) => (x.id === edit.id ? edit : x))), "Charge saved");
            setEdit(null);
          }}>Save charge</button></>
        }>
          <Field label="Name"><input className="input" maxLength={40} placeholder="For example, City tax" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <div className="grid-2">
            <Field label="Amount" error={edit.type === "percent" && edit.amount > 100 ? "Use 100% or less" : undefined}><Num value={edit.amount} prefix={edit.type === "percent" ? undefined : "₹"} suffix={edit.type === "percent" ? "%" : undefined} onChange={(amount) => setEdit({ ...edit, amount })} /></Field>
            <Field label="Charged"><Select value={edit.type} onChange={(type) => setEdit({ ...edit, type: type as Charge["type"] })} options={TYPES} /></Field>
          </div>
          <div className="field mt">
            <span className="label">Is it already in the room price?</span>
            <Segmented label="Included in room price" value={edit.included ? "yes" : "no"} onChange={(v) => setEdit({ ...edit, included: v === "yes" })} options={[{ value: "yes", label: "Yes, included" }, { value: "no", label: "No, added on top" }]} />
          </div>
        </Modal>
      )}
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={badNumber ? "Enter your VAT or GST number" : undefined} />
    </Page>
  );
}
