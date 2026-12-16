"use client";
import Link from "next/link";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, downloadCsv, Empty, Field, Modal, Page, Segmented, Select, Stat, Table } from "@/components/hub/ui";
import { addDays, COMMISSION, fmtDate, inr, nightsOf, plural, roomName, stageOf, TODAY, type Reservation } from "@/lib/hub";

type DateKey = "from" | "to" | "booked";
const PILL: Record<string, string> = { Upcoming: "pill-green", "Staying now": "pill-amber", "Checked out": "pill-grey", Cancelled: "pill-red", "No-show": "pill-red" };

export default function ReservationsPage() {
  const { state, set } = useHub();
  const [by, setBy] = useState<DateKey>("from");
  const [from, setFrom] = useState(addDays(TODAY, -14));
  const [to, setTo] = useState(addDays(TODAY, 45));
  const [status, setStatus] = useState<"all" | "active" | "cancelled">("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const list = state.reservations
    .filter((r) => (!from || r[by] >= from) && (!to || r[by] <= to))
    .filter((r) => status === "all" || (status === "active") === (r.state === "confirmed"))
    .filter((r) => `${r.guest} ${r.id}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => a[by].localeCompare(b[by]));
  const live = state.reservations.filter((r) => r.state === "confirmed");
  const r = state.reservations.find((x) => x.id === openId);
  const thread = r && state.threads.find((t) => t.reservation === r.id);

  const mark = (id: string, s: Reservation["state"], toast: string) => set("reservations", (rs) => rs.map((x) => (x.id === id ? { ...x, state: s } : x)), toast);

  return (
    <Page
      section="Manage" title="Reservations" sample lead="Find a booking, see its details and keep track of arrivals."
      actions={<button className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => downloadCsv("reservations.csv", [
        ["Booking number", "Guest", "Country", "Guests", "Room", "Check-in", "Check-out", "Nights", "Booked on", "Status", "Price (INR)", "Commission (INR)"],
        ...list.map((x) => [x.id, x.guest, x.country, x.guests, roomName(state, x.room), x.from, x.to, nightsOf(x), x.booked, stageOf(x), x.total, x.state === "confirmed" ? Math.round(x.total * COMMISSION) : 0]),
      ])}>Download list</button>}
    >
      <div className="stat-row">
        <Stat label="Arriving today" value={live.filter((x) => x.from === TODAY).length} />
        <Stat label="Staying now" value={live.filter((x) => stageOf(x) === "Staying now").length} />
        <Stat label="Arriving in the next 7 days" value={live.filter((x) => x.from > TODAY && x.from <= addDays(TODAY, 7)).length} />
      </div>
      <Card>
        <div className="row-wrap" style={{ alignItems: "flex-end", marginBottom: 18 }}>
          <div><Field label="Date of"><Select small value={by} onChange={(v) => setBy(v as DateKey)} options={[{ value: "from", label: "Check-in" }, { value: "to", label: "Check-out" }, { value: "booked", label: "Booking" }]} /></Field></div>
          <div><Field label="From"><input className="input sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field></div>
          <div><Field label="Until"><input className="input sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field></div>
          <div style={{ flex: "1 1 180px" }}><Field label="Search"><input className="input sm" style={{ width: "100%" }} placeholder="Guest name or booking number" value={q} onChange={(e) => setQ(e.target.value)} /></Field></div>
          <Segmented label="Status" value={status} onChange={setStatus} options={[{ value: "all", label: "All" }, { value: "active", label: "Confirmed" }, { value: "cancelled", label: "Cancelled" }]} />
        </div>
        {!list.length ? <Empty title="No reservations found" text="Try a wider date range or clear your search." /> : (
          <Table>
            <thead><tr><th>Guest</th><th>Check-in</th><th>Check-out</th><th>Room</th><th>Status</th><th className="r">Price</th><th><span className="hint">Details</span></th></tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id}>
                  <td><b>{x.guest}</b><small>{plural(x.guests, "guest")}, {x.country}</small></td>
                  <td className="nowrap">{fmtDate(x.from)}</td>
                  <td className="nowrap">{fmtDate(x.to)}<small>{plural(nightsOf(x), "night")}</small></td>
                  <td>{roomName(state, x.room)}</td>
                  <td><span className={`pill nowrap ${PILL[stageOf(x)]}`}>{stageOf(x)}</span></td>
                  <td className="r">{inr(x.total)}</td>
                  <td><button className="link-btn" aria-label={`View booking for ${x.guest}`} onClick={() => setOpenId(x.id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      {r && (
        <Modal title={r.guest} onClose={() => setOpenId(null)} footer={
          <>
            {r.state === "confirmed" && r.from <= TODAY && r.to >= addDays(TODAY, -2) && <button className="btn btn-ghost btn-sm" onClick={() => mark(r.id, "no-show", "Marked as a no-show")}>Mark as no-show</button>}
            {r.state === "no-show" && <button className="btn btn-ghost btn-sm" onClick={() => mark(r.id, "confirmed", "No-show removed")}>Undo no-show</button>}
            {thread && <Link className="btn btn-primary btn-sm" href="/inbox/reservations">Open messages</Link>}
          </>
        }>
          <dl className="kv">
            <dt>Booking number</dt><dd>{r.id}</dd>
            <dt>Status</dt><dd><span className={`pill ${PILL[stageOf(r)]}`}>{stageOf(r)}</span></dd>
            <dt>Stay</dt><dd>{fmtDate(r.from)} to {fmtDate(r.to)}, {plural(nightsOf(r), "night")}</dd>
            <dt>Room</dt><dd>{roomName(state, r.room)}</dd>
            <dt>Guests</dt><dd>{r.guests}, from {r.country}</dd>
            <dt>Booked on</dt><dd>{fmtDate(r.booked)}</dd>
            {r.note && <><dt>Guest&apos;s request</dt><dd>{r.note}</dd></>}
            <dt>Price</dt><dd>{inr(r.total)}</dd>
            <dt>Commission</dt><dd>{r.state === "confirmed" ? `${inr(r.total * COMMISSION)} (${COMMISSION * 100}%)` : "None"}</dd>
          </dl>
        </Modal>
      )}
    </Page>
  );
}
