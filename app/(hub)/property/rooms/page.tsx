"use client";
import Link from "next/link";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Empty, Field, Modal, Num, Page, Segmented, Select, Switch } from "@/components/hub/ui";
import { BED_TYPES, inr, plural, ROOM_TYPES, TODAY, uid, type Room } from "@/lib/hub";

const blank = (): Room => ({ id: uid(), name: "", type: ROOM_TYPES[0], units: 1, guests: 2, size: 20, beds: [{ type: "Double bed", count: 1 }], bath: "Private", smoking: false, price: 3000, amenities: [] });
const bedText = (r: Room) => r.beds.map((b) => `${b.count} ${b.type.toLowerCase()}${b.count > 1 ? "s" : ""}`).join(", ");

export default function RoomsPage() {
  const { state, set } = useHub();
  const [edit, setEdit] = useState<Room | null>(null);
  const [removing, setRemoving] = useState<Room | null>(null);
  const isNew = edit && !state.rooms.some((r) => r.id === edit.id);
  const up = (p: Partial<Room>) => setEdit((r) => r && { ...r, ...p });
  const future = (id: string) => state.reservations.filter((r) => r.room === id && r.state === "confirmed" && r.to > TODAY).length;

  function save() {
    if (!edit) return;
    const room = { ...edit, name: edit.name.trim() };
    set("rooms", (l) => (isNew ? [...l, room] : l.map((r) => (r.id === room.id ? room : r))), isNew ? "Room added" : "Room saved");
    // A new room goes on sale with the standard-price plans straight away.
    if (isNew) set("plans", (ps) => ps.map((p) => (p.discount === 0 ? { ...p, rooms: [...p.rooms, room.id] } : p)));
    setEdit(null);
  }
  function remove(r: Room) {
    set("rooms", (l) => l.filter((x) => x.id !== r.id), "Room deleted");
    set("plans", (ps) => ps.map((p) => ({ ...p, rooms: p.rooms.filter((id) => id !== r.id) })));
    set("photos", (ps) => ps.map((p) => (p.tag === r.id ? { ...p, tag: "Property" } : p)));
    setRemoving(null);
  }

  return (
    <Page section="Property" title="Room details" lead="The room types you offer, how many you have and who they sleep." actions={<button className="btn btn-primary btn-sm" onClick={() => setEdit(blank())}>Add room</button>}>
      {!state.rooms.length && <Card><Empty title="No rooms yet" text="Add your first room to start taking bookings." /></Card>}
      {state.rooms.map((r) => (
        <Card key={r.id} title={r.name} sub={`${r.type}, ${plural(r.units, "room")} of this type`} aside={<>
          <button className="btn btn-ghost btn-sm" aria-label={`Edit ${r.name}`} onClick={() => setEdit(r)}>Edit</button>
          <button className="btn btn-ghost btn-sm danger" aria-label={`Delete ${r.name}`} onClick={() => setRemoving(r)}>Delete</button>
        </>}>
          <dl className="kv">
            <dt>Sleeps</dt><dd>{plural(r.guests, "guest")}</dd>
            <dt>Beds</dt><dd>{bedText(r)}</dd>
            <dt>Size</dt><dd>{r.size ? `${r.size} m²` : "Not added"}</dd>
            <dt>Bathroom</dt><dd>{r.bath}</dd>
            <dt>Smoking</dt><dd>{r.smoking ? "Allowed" : "Not allowed"}</dd>
            <dt>Standard price</dt><dd>{inr(r.price)} a night</dd>
            <dt>Amenities</dt><dd>{r.amenities.length} added, <Link href="/property/amenities">edit amenities</Link></dd>
          </dl>
        </Card>
      ))}

      {edit && (
        <Modal title={isNew ? "Add room" : "Edit room"} onClose={() => setEdit(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>Cancel</button><button className="btn btn-primary btn-sm" disabled={!edit.name.trim() || !edit.beds.length || !edit.size} onClick={save}>Save room</button></>
        }>
          <div className="grid-2">
            <Field label="Room name"><input className="input" maxLength={60} placeholder="For example, Sea View Double" value={edit.name} onChange={(e) => up({ name: e.target.value })} /></Field>
            <Field label="Room type"><Select value={edit.type} onChange={(type) => up({ type })} options={ROOM_TYPES} /></Field>
          </div>
          <div className="grid-2 mt">
            <Field label="How many of this type"><Num min={1} max={500} value={edit.units} onChange={(units) => up({ units })} /></Field>
            <Field label="Sleeps"><Num min={1} max={20} suffix="guests" value={edit.guests} onChange={(guests) => up({ guests })} /></Field>
            <Field label="Size"><Num max={1000} suffix="m²" value={edit.size} onChange={(size) => up({ size })} /></Field>
            <Field label="Standard price per night"><Num prefix="₹" min={1} value={edit.price} onChange={(price) => up({ price })} /></Field>
          </div>
          <div className="field mt">
            <span className="label">Beds</span>
            {edit.beds.map((b, i) => (
              <div key={i} className="row-wrap">
                <span style={{ width: 80 }}><Num label={`Number of ${b.type}s`} min={1} max={20} value={b.count} onChange={(count) => up({ beds: edit.beds.map((x, j) => (j === i ? { ...x, count } : x)) })} /></span>
                <Select small label="Bed type" value={b.type} onChange={(type) => up({ beds: edit.beds.map((x, j) => (j === i ? { ...x, type } : x)) })} options={BED_TYPES} />
                {edit.beds.length > 1 && <button className="link-btn danger" aria-label={`Remove ${b.type}`} onClick={() => up({ beds: edit.beds.filter((_, j) => j !== i) })}>Remove</button>}
              </div>
            ))}
            <div><button className="link-btn" onClick={() => up({ beds: [...edit.beds, { type: "Single bed", count: 1 }] })}>+ Add another bed</button></div>
          </div>
          <div className="field">
            <span className="label">Bathroom</span>
            <Segmented label="Bathroom" value={edit.bath} onChange={(bath) => up({ bath })} options={[{ value: "Private", label: "Private" }, { value: "Shared", label: "Shared" }]} />
          </div>
          <Switch label="Smoking allowed" on={edit.smoking} onChange={(smoking) => up({ smoking })} />
        </Modal>
      )}
      {removing && (
        <Modal title={`Delete ${removing.name}?`} onClose={() => setRemoving(null)} footer={
          future(removing.id) ? <button className="btn btn-primary btn-sm" onClick={() => setRemoving(null)}>Got it</button>
            : <><button className="btn btn-ghost btn-sm" onClick={() => setRemoving(null)}>Keep it</button><button className="btn btn-primary btn-sm" onClick={() => remove(removing)}>Delete room</button></>
        }>
          {future(removing.id)
            ? <p>This room has {plural(future(removing.id), "current or upcoming reservation")}, so it can&apos;t be deleted yet. <Link href="/pricing/open-close">Close it</Link> to stop new bookings instead.</p>
            : <p>The room is removed from your property page and rate plans. Its photos move to your property photos.</p>}
        </Modal>
      )}
    </Page>
  );
}
