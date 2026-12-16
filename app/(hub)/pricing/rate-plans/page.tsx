"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Chip, Empty, Field, Modal, Num, Page, Select, Switch, toggle } from "@/components/hub/ui";
import { CANCEL_OPTIONS, inr, MEALS, plural, roomName, uid, type RatePlan } from "@/lib/hub";

export default function RatePlansPage() {
  const { state, set } = useHub();
  const [edit, setEdit] = useState<RatePlan | null>(null);
  const [removing, setRemoving] = useState<RatePlan | null>(null);
  const isNew = edit && !state.plans.some((p) => p.id === edit.id);
  const cheapest = (p: RatePlan) => Math.min(...state.rooms.filter((r) => p.rooms.includes(r.id)).map((r) => r.price * (1 - p.discount / 100)));
  const clash = !!edit && state.plans.some((p) => p.id !== edit.id && p.name.trim().toLowerCase() === edit.name.trim().toLowerCase());

  function save() {
    if (!edit) return;
    const plan = { ...edit, name: edit.name.trim() };
    set("plans", (ps) => (isNew ? [...ps, plan] : ps.map((p) => (p.id === plan.id ? plan : p))), isNew ? "Rate plan added" : "Rate plan saved");
    setEdit(null);
  }

  return (
    <Page
      section="Calendar & pricing" title="Rate plans" lead="Offer the same room on different terms, such as a lower price that can't be refunded."
      actions={<button className="btn btn-primary btn-sm" onClick={() => setEdit({ id: uid(), name: "", cancel: CANCEL_OPTIONS[0], meals: MEALS[0], discount: 0, minStay: 1, active: true, rooms: state.rooms.map((r) => r.id) })}>Add rate plan</button>}
    >
      {state.plans.length === 0 && <Card><Empty title="No rate plans" text="Add a rate plan so guests can book your rooms." /></Card>}
      <div className="cards">
        {state.plans.map((p) => (
          <Card
            key={p.id} title={p.name}
            aside={<Switch hideLabel label={`${p.name} is on sale`} on={p.active} onChange={(active) => set("plans", (ps) => ps.map((x) => (x.id === p.id ? { ...x, active } : x)), active ? `${p.name} is on sale` : `${p.name} is paused`)} />}
          >
            <p style={{ marginBottom: 12 }}><span className={`pill ${p.active ? "pill-green" : "pill-grey"}`}>{p.active ? "On sale" : "Paused"}</span></p>
            <p>{p.cancel}</p>
            <p>{p.meals}</p>
            <p>{p.minStay > 1 ? `Minimum ${plural(p.minStay, "night")}` : "No minimum stay"}</p>
            <p className="muted" style={{ margin: "10px 0" }}>{p.rooms.map((id) => roomName(state, id)).join(", ")}</p>
            <p><b>{p.discount ? `${p.discount}% below your standard price` : "Standard price"}</b>{p.rooms.length > 0 && Number.isFinite(cheapest(p)) && <>, from {inr(cheapest(p))}</>}</p>
            <div className="row-wrap mt">
              <button className="btn btn-ghost btn-sm" onClick={() => setEdit(p)}>Edit</button>
              <button className="btn btn-ghost btn-sm danger" onClick={() => setRemoving(p)}>Delete</button>
            </div>
          </Card>
        ))}
      </div>

      {edit && (
        <Modal title={isNew ? "Add rate plan" : "Edit rate plan"} onClose={() => setEdit(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>Cancel</button><button className="btn btn-primary btn-sm" disabled={!edit.name.trim() || clash || !edit.rooms.length} onClick={save}>Save rate plan</button></>
        }>
          <Field label="Name" hint="Only you see this name" error={clash ? "You already have a rate plan with this name" : undefined}><input className="input" value={edit.name} maxLength={50} placeholder="For example, Early booker" onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="Cancellation"><Select value={edit.cancel} onChange={(cancel) => setEdit({ ...edit, cancel })} options={CANCEL_OPTIONS} /></Field>
          <Field label="Meals"><Select value={edit.meals} onChange={(meals) => setEdit({ ...edit, meals })} options={MEALS} /></Field>
          <div className="grid-2">
            <Field label="Discount on standard price"><Num suffix="%" max={60} value={edit.discount} onChange={(discount) => setEdit({ ...edit, discount })} /></Field>
            <Field label="Minimum stay"><Num suffix="nights" min={1} max={30} value={edit.minStay} onChange={(minStay) => setEdit({ ...edit, minStay })} /></Field>
          </div>
          <div className="field mt">
            <span className="label">Rooms</span>
            <div className="row-wrap">{state.rooms.map((r) => <Chip key={r.id} on={edit.rooms.includes(r.id)} onClick={() => setEdit({ ...edit, rooms: toggle(edit.rooms, r.id) })}>{r.name}</Chip>)}</div>
            {!edit.rooms.length && <span className="error-text">Choose at least one room</span>}
          </div>
        </Modal>
      )}
      {removing && (
        <Modal title={`Delete ${removing.name}?`} onClose={() => setRemoving(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setRemoving(null)}>Keep it</button><button className="btn btn-primary btn-sm" onClick={() => {
            set("plans", (ps) => ps.filter((p) => p.id !== removing.id), "Rate plan deleted");
            set("mobile", (m) => ({ ...m, plans: m.plans.filter((id) => id !== removing.id) }));
            setRemoving(null);
          }}>Delete rate plan</button></>
        }>
          <p>Guests can no longer book this rate. Existing reservations keep their terms.</p>
        </Modal>
      )}
    </Page>
  );
}
