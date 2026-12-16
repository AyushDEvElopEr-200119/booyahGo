"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Chip, Field, Page, Segmented, toggle } from "@/components/hub/ui";
import { addDays, dayInfo, dayKey, fmtDate, patchDays, plural, range, TODAY, weekday, WEEKDAYS } from "@/lib/hub";

export default function OpenClosePage() {
  const { state, set } = useHub();
  const [action, setAction] = useState<"close" | "open">("close");
  const [from, setFrom] = useState(TODAY);
  const [to, setTo] = useState(addDays(TODAY, 6));
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [rooms, setRooms] = useState<string[]>(state.rooms.map((r) => r.id));

  const maxDate = addDays(TODAY, 730);
  const badRange = !from || !to || to < from || from < TODAY || to > maxDate;
  const dates = badRange ? [] : range(from, to).filter((d) => days.includes(weekday(d)));
  const changes = state.rooms
    .filter((r) => rooms.includes(r.id))
    .flatMap((r) => dates.filter((d) => dayInfo(state, r, d).open !== (action === "open")).map((d) => dayKey(r.id, d)));
  const strip = range(TODAY, addDays(TODAY, 20));

  return (
    <Page section="Calendar & pricing" title="Open/close rooms" lead="Stop or restart bookings for many days at once. Bookings you already have are not affected.">
      <Card title="Choose dates and rooms">
        <div className="field">
          <span className="label">What would you like to do?</span>
          <Segmented label="Action" value={action} onChange={setAction} options={[{ value: "close", label: "Close rooms" }, { value: "open", label: "Open rooms" }]} />
        </div>
        <div className="grid-2">
          <Field label="From"><input className="input" type="date" min={TODAY} max={maxDate} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="Up to and including" error={badRange ? "Choose an end date on or after the start date, within two years" : undefined}>
            <input className="input" type="date" min={from || TODAY} max={maxDate} value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
        <div className="field">
          <span className="label">Days of the week</span>
          <div className="row-wrap">{WEEKDAYS.map((w, i) => <Chip key={w} on={days.includes(i)} onClick={() => setDays(toggle(days, i))}>{w}</Chip>)}</div>
        </div>
        <div className="field">
          <span className="label">Rooms</span>
          <div className="row-wrap">{state.rooms.map((r) => <Chip key={r.id} on={rooms.includes(r.id)} onClick={() => setRooms(toggle(rooms, r.id))}>{r.name}</Chip>)}</div>
        </div>
        <div className="row-wrap mt">
          <button
            className="btn btn-primary" disabled={!changes.length}
            onClick={() => set("days", (d) => patchDays(d, changes, { open: action === "open" }), action === "open" ? "Rooms opened" : "Rooms closed")}
          >{action === "open" ? "Open rooms" : "Close rooms"}</button>
          <span className="muted">
            {changes.length ? `This ${action === "open" ? "opens" : "closes"} ${plural(changes.length, "night")} across ${plural(new Set(changes.map((k) => k.split("|")[0])).size, "room type")}.`
              : `Nothing to change: everything you selected is already ${action === "open" ? "open" : "closed"}.`}
          </span>
        </div>
      </Card>

      <Card title="Next 3 weeks" sub="Select a square to open or close a single night.">
        <div className="table-wrap">
          <table className="plan">
            <thead><tr><th>Room</th>{strip.map((d) => <th key={d} className={weekday(d) > 4 ? "we" : ""}>{WEEKDAYS[weekday(d)]}<br />{+d.slice(8)}</th>)}</tr></thead>
            <tbody>
              {state.rooms.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  {strip.map((d) => {
                    const { open } = dayInfo(state, r, d);
                    return (
                      <td key={d}>
                        <button className={`cell ${open ? "" : "off"}`} aria-pressed={open} aria-label={`${r.name}, ${fmtDate(d)}: ${open ? "open" : "closed"}`}
                          onClick={() => set("days", (x) => patchDays(x, [dayKey(r.id, d)], { open: !open }))}>{open ? "✓" : "✕"}</button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Page>
  );
}
