"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Field, Modal, Num, Page, Segmented, Stat, Switch } from "@/components/hub/ui";
import { ChevronLeft, ChevronRight } from "@/components/Icons";
import { addDays, dayInfo, dayKey, fmtDate, fmtShort, patchDays, range, TODAY, weekday, WEEKDAYS, type Room } from "@/lib/hub";

export default function AvailabilityPage() {
  const { state, set } = useHub();
  const [start, setStart] = useState(TODAY);
  const [span, setSpan] = useState<"14" | "30">("14");
  const [edit, setEdit] = useState<{ room: Room; date: string; units: number; open: boolean } | null>(null);

  const n = +span;
  const dates = range(start, addDays(start, n - 1));
  const totals = dates.map((d) => state.rooms.reduce((a, r) => {
    const i = dayInfo(state, r, d);
    return { booked: a.booked + i.booked, left: a.left + i.left };
  }, { booked: 0, left: 0 }));
  const booked = totals.reduce((a, t) => a + t.booked, 0);
  const left = totals.reduce((a, t) => a + t.left, 0);
  const pct = (t: { booked: number; left: number }) => (t.booked + t.left ? Math.round((t.booked / (t.booked + t.left)) * 100) : 0);
  const quiet = dates.map((d, i) => ({ d, p: pct(totals[i]), left: totals[i].left })).filter((x) => x.left > 0).sort((a, b) => a.p - b.p)[0];

  return (
    <Page section="Calendar & pricing" title="Availability planner" sample lead="See every room side by side and adjust how many you sell each night.">
      <div className="stat-row">
        <Stat label="Occupancy" value={`${pct({ booked, left })}%`} sub={`${fmtShort(dates[0])} to ${fmtShort(dates[n - 1])}`} />
        <Stat label="Room nights booked" value={booked} />
        <Stat label="Room nights left to sell" value={left} sub={quiet ? `Quietest night: ${fmtShort(quiet.d)}` : undefined} />
      </div>
      <Card
        title="Rooms left to sell" sub="Select a night to change it."
        aside={<>
          <Segmented label="Days shown" value={span} onChange={setSpan} options={[{ value: "14", label: "14 days" }, { value: "30", label: "30 days" }]} />
          <div className="month-nav">
            <button className="sq" aria-label="Earlier" disabled={start <= TODAY} onClick={() => setStart(addDays(start, -n) < TODAY ? TODAY : addDays(start, -n))}><ChevronLeft /></button>
            <button className="sq" aria-label="Later" onClick={() => setStart(addDays(start, n))}><ChevronRight /></button>
          </div>
        </>}
      >
        <div className="table-wrap">
          <table className="plan">
            <thead><tr><th>Room</th>{dates.map((d, i) => <th key={d} className={weekday(d) > 4 ? "we" : ""}>{WEEKDAYS[weekday(d)]}<br />{i === 0 || d.endsWith("-01") ? fmtShort(d) : +d.slice(8)}</th>)}</tr></thead>
            <tbody>
              {state.rooms.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  {dates.map((d) => {
                    const i = dayInfo(state, r, d);
                    return (
                      <td key={d}>
                        <button className={`cell ${!i.open ? "off" : i.left <= 1 ? "low" : ""}`} aria-label={`${r.name}, ${fmtDate(d)}: ${i.open ? `${i.left} left, ${i.booked} booked` : "closed"}`} onClick={() => setEdit({ room: r, date: d, units: i.units, open: i.open })}>
                          {i.open ? i.left : "✕"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr><td className="muted">Occupancy</td>{totals.map((t, i) => <td key={dates[i]} className="muted" style={{ padding: 8, fontWeight: 700 }}>{pct(t)}%</td>)}</tr>
            </tbody>
          </table>
        </div>
        <div className="legend mt" style={{ paddingTop: 24 }}>
          <span><i style={{ background: "var(--green-100)" }} /> 2 or more left</span>
          <span><i style={{ background: "var(--amber-100)" }} /> 1 left or sold out</span>
          <span><i className="hatch" /> Closed</span>
        </div>
      </Card>

      {edit && (
        <Modal title={edit.room.name} onClose={() => setEdit(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={() => {
            set("days", (x) => patchDays(x, [dayKey(edit.room.id, edit.date)], { units: edit.units, open: edit.open }), `${fmtShort(edit.date)} updated`);
            setEdit(null);
          }}>Save night</button></>
        }>
          <p className="muted" style={{ marginBottom: 18 }}>{fmtDate(edit.date)}, {dayInfo(state, edit.room, edit.date).booked} already booked</p>
          <Switch label="Open for booking" on={edit.open} onChange={(open) => setEdit({ ...edit, open })} />
          <div className="mt"><Field label="Rooms to sell in total" hint={`You have ${edit.room.units} of this type`}><Num max={edit.room.units} value={edit.units} onChange={(units) => setEdit({ ...edit, units })} /></Field></div>
        </Modal>
      )}
    </Page>
  );
}
