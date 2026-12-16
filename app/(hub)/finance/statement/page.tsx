"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, downloadCsv, Empty, Field, Modal, Page, Select, Stat, Table } from "@/components/hub/ui";
import { COMMISSION, fmtMonth, fmtShort, inr, lastMonths, nightsOf, plural, stageOf, stayedIn, sum, THIS_MONTH, TODAY } from "@/lib/hub";

const REASONS = ["Guest did not arrive", "Guest left early", "The price is wrong", "Something else"];

export default function StatementPage() {
  const { state, set } = useHub();
  const [month, setMonth] = useState(THIS_MONTH);
  const [report, setReport] = useState<{ id: string; reason: string } | null>(null);

  const months = lastMonths(6).reverse();
  // Stays that ended this month, plus cancellations and no-shows, which carry no commission.
  const list = state.reservations.filter((r) => r.to <= TODAY && r.to.startsWith(month)).sort((a, b) => a.to.localeCompare(b.to));
  const gross = sum(stayedIn(state, month));
  const fee = (r: (typeof list)[number]) => (r.state === "confirmed" ? r.total * COMMISSION : 0);

  return (
    <Page
      section="Finance" title="Reservations statement" sample lead="Every reservation that ended in a month, with its commission. Check it before you are invoiced."
      actions={<>
        <Select small label="Month" value={month} onChange={setMonth} options={months.map((m) => ({ value: m, label: fmtMonth(m) }))} />
        <button className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => downloadCsv(`statement-${month}.csv`, [
          ["Booking number", "Guest", "Check-in", "Check-out", "Nights", "Status", "Booking value (INR)", "Commission (INR)", "Reported problem"],
          ...list.map((r) => [r.id, r.guest, r.from, r.to, nightsOf(r), stageOf(r), r.state === "confirmed" ? r.total : 0, Math.round(fee(r)), state.disputes[r.id] ?? ""]),
        ])}>Download</button>
      </>}
    >
      <div className="stat-row">
        <Stat label="Booking value" value={inr(gross)} sub={month === THIS_MONTH ? "So far this month" : undefined} />
        <Stat label={`Commission (${COMMISSION * 100}%)`} value={inr(gross * COMMISSION)} />
        <Stat label="You keep" value={inr(gross * (1 - COMMISSION))} />
      </div>
      <Card title={fmtMonth(month)} sub={plural(list.length, "reservation")}>
        {!list.length ? <Empty title="No reservations ended in this month" /> : (
          <Table>
            <thead><tr><th>Guest</th><th>Stay</th><th>Status</th><th className="r">Value</th><th className="r">Commission</th><th /></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.guest}</b><small>{r.id}</small></td>
                  <td className="nowrap">{fmtShort(r.from)} to {fmtShort(r.to)}<small>{plural(nightsOf(r), "night")}</small></td>
                  <td><span className={`pill nowrap ${r.state === "confirmed" ? "pill-grey" : "pill-red"}`}>{stageOf(r)}</span>{state.disputes[r.id] && <small>Reported: {state.disputes[r.id].toLowerCase()}</small>}</td>
                  <td className="r">{inr(r.state === "confirmed" ? r.total : 0)}</td>
                  <td className="r">{inr(fee(r))}</td>
                  <td className="r">{r.state === "confirmed" && (state.disputes[r.id]
                    ? <button className="link-btn" aria-label={`Withdraw report for ${r.guest}`} onClick={() => set("disputes", ({ [r.id]: _gone, ...rest }) => rest, "Report withdrawn")}>Withdraw</button>
                    : <button className="link-btn" aria-label={`Report a problem with ${r.guest}`} onClick={() => setReport({ id: r.id, reason: REASONS[0] })}>Report a problem</button>)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={3}>Total</td><td className="r">{inr(gross)}</td><td className="r">{inr(gross * COMMISSION)}</td><td /></tr></tfoot>
          </Table>
        )}
      </Card>
      {report && (
        <Modal title="Report a problem" onClose={() => setReport(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setReport(null)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={() => { set("disputes", (d) => ({ ...d, [report.id]: report.reason }), "Problem reported"); setReport(null); }}>Send report</button></>
        }>
          <p className="muted" style={{ marginBottom: 16 }}>Booking {report.id}. The commission stays on your statement until the report is reviewed.</p>
          <Field label="What went wrong?"><Select value={report.reason} onChange={(reason) => setReport({ ...report, reason })} options={REASONS} /></Field>
        </Modal>
      )}
    </Page>
  );
}
