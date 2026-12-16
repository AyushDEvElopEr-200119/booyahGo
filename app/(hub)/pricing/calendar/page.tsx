"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Empty, Field, Num, Page, Segmented, Select } from "@/components/hub/ui";
import { ChevronLeft, ChevronRight } from "@/components/Icons";
import { addMonths, dayInfo, dayKey, daysInMonth, fmtDate, fmtMonth, inr, patchDays, plural, range, THIS_MONTH, TODAY, weekday, WEEKDAYS, type Day } from "@/lib/hub";

export default function CalendarPage() {
  const { state, set } = useHub();
  const [roomId, setRoomId] = useState(state.rooms[0]?.id ?? "");
  const [month, setMonth] = useState(THIS_MONTH);
  const [sel, setSel] = useState<[string, string] | null>(null);
  const [form, setForm] = useState({ price: 0, units: 0, minStay: 1, open: true });

  const room = state.rooms.find((r) => r.id === roomId) ?? state.rooms[0];
  if (!room) return <Page section="Calendar & pricing" title="Calendar" lead="Set prices and availability day by day."><Card><Empty title="No rooms yet" text="Add a room in Room details to see its calendar." /></Card></Page>;

  const first = `${month}-01`;
  const dates = range(first, `${month}-${daysInMonth(month)}`);
  const picked = sel ? range(sel[0], sel[1]) : [];

  function load(from: string, to: string) {
    const d = dayInfo(state, room!, from);
    setSel([from, to]);
    setForm({ price: d.price, units: d.units, minStay: d.minStay, open: d.open });
  }
  // First click starts a range, second click ends it, third starts again.
  const click = (d: string) => (sel && sel[0] === sel[1] && d > sel[0] ? load(sel[0], d) : load(d, d));

  function apply() {
    // Only write what was changed, so a range keeps its other per-day values.
    const start = dayInfo(state, room!, picked[0]);
    const patch: Day = {};
    if (form.price !== start.price) patch.price = form.price;
    if (form.units !== start.units) patch.units = form.units;
    if (form.minStay !== start.minStay) patch.minStay = form.minStay;
    patch.open = form.open;
    set("days", (days) => patchDays(days, picked.map((d) => dayKey(room!.id, d)), patch), `${plural(picked.length, "day")} updated`);
    setSel(null);
  }

  return (
    <Page
      section="Calendar & pricing" title="Calendar" sample lead="Select a day, or a first and last day, to change its price and availability."
      actions={<Select small label="Room" value={room.id} onChange={(v) => { setRoomId(v); setSel(null); }} options={state.rooms.map((r) => ({ value: r.id, label: r.name }))} />}
    >
      <div className="split">
        <Card
          title={room.name} sub={`${plural(room.units, "room")} of this type`}
          aside={
            <div className="month-nav">
              <button className="sq" aria-label="Previous month" disabled={month <= THIS_MONTH} onClick={() => setMonth(addMonths(month, -1))}><ChevronLeft /></button>
              <b aria-live="polite">{fmtMonth(month)}</b>
              <button className="sq" aria-label="Next month" disabled={month >= addMonths(THIS_MONTH, 23)} onClick={() => setMonth(addMonths(month, 1))}><ChevronRight /></button>
            </div>
          }
        >
          <div className="cal-grid">
            {WEEKDAYS.map((w) => <span key={w} className="wd">{w}</span>)}
            {dates.map((d, i) => {
              const info = dayInfo(state, room, d);
              const status = !info.open ? "Closed" : info.left === 0 ? "Sold out" : `${info.left} left`;
              return (
                <button
                  key={d} disabled={d < TODAY} onClick={() => click(d)} aria-pressed={picked.includes(d)} aria-label={`${fmtDate(d)}, ${inr(info.price)}, ${status}`}
                  style={i === 0 ? { gridColumnStart: weekday(d) + 1 } : undefined}
                  className={`cal-day ${!info.open ? "closed" : info.left === 0 ? "full" : ""} ${picked.includes(d) ? "sel" : ""} ${d === TODAY ? "today" : ""}`}
                >
                  <b>{+d.slice(8)}</b>
                  <span className="p">{inr(info.price)}</span>
                  <small>{status}</small>
                </button>
              );
            })}
          </div>
          <div className="legend">
            <span><i style={{ background: "#fff" }} /> Open</span>
            <span><i className="hatch" /> Closed</span>
            <span><i style={{ background: "var(--amber-50)" }} /> Sold out</span>
          </div>
        </Card>

        <div className="stick">
          <Card title={sel ? (sel[0] === sel[1] ? fmtDate(sel[0]) : `${fmtDate(sel[0])} to ${fmtDate(sel[1])}`) : "Edit days"} sub={sel ? plural(picked.length, "day") + " selected" : undefined}>
            {!sel ? <p className="muted">Pick a day in the calendar to start. Pick a later day to select everything in between.</p> : (
              <>
                <div className="field">
                  <span className="label">Status</span>
                  <Segmented label="Status" value={form.open ? "open" : "closed"} onChange={(v) => setForm({ ...form, open: v === "open" })} options={[{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }]} />
                </div>
                <Field label="Price per night"><Num prefix="₹" min={1} value={form.price} onChange={(price) => setForm({ ...form, price })} /></Field>
                <Field label="Rooms to sell" hint={`You have ${room.units} of this type`}><Num max={room.units} value={form.units} onChange={(units) => setForm({ ...form, units })} /></Field>
                <Field label="Minimum stay"><Num min={1} max={30} suffix="nights" value={form.minStay} onChange={(minStay) => setForm({ ...form, minStay })} /></Field>
                <div className="row-wrap mt">
                  <button className="btn btn-primary btn-sm" onClick={apply}>Save days</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSel(null)}>Cancel</button>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </Page>
  );
}
