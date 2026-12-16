"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Page, Segmented, Stat, Table } from "@/components/hub/ui";
import { COMMISSION, fmtMonth, inr, lastMonths, nightsOf, plural, stayedIn, sum, THIS_MONTH } from "@/lib/hub";

export default function OverviewPage() {
  const { state } = useHub();
  const [span, setSpan] = useState<"3" | "6">("6");

  const rows = lastMonths(+span).map((m) => {
    const stays = stayedIn(state, m);
    const gross = sum(stays);
    return { m, stays, gross, fee: gross * COMMISSION, net: gross * (1 - COMMISSION), nights: stays.reduce((a, r) => a + nightsOf(r), 0) };
  });
  const t = rows.reduce((a, r) => ({ gross: a.gross + r.gross, fee: a.fee + r.fee, net: a.net + r.net, nights: a.nights + r.nights, stays: a.stays + r.stays.length }), { gross: 0, fee: 0, net: 0, nights: 0, stays: 0 });
  const max = Math.max(...rows.map((r) => r.gross), 1);
  const all = rows.flatMap((r) => r.stays);
  const byRoom = state.rooms.map((r) => ({ name: r.name, total: sum(all.filter((x) => x.room === r.id)) })).sort((a, b) => b.total - a.total);

  return (
    <Page section="Finance" title="Financial overview" sample lead="What your finished stays have earned." actions={<Segmented label="Period" value={span} onChange={setSpan} options={[{ value: "3", label: "3 months" }, { value: "6", label: "6 months" }]} />}>
      <div className="stat-row four">
        <Stat label="Booking value" value={inr(t.gross)} sub={plural(t.stays, "stay")} />
        <Stat label="Commission" value={inr(t.fee)} sub={`${COMMISSION * 100}% of booking value`} />
        <Stat label="You keep" value={inr(t.net)} />
        <Stat label="Average per night" value={inr(t.nights ? t.gross / t.nights : 0)} sub={`${plural(t.nights, "night")} sold`} />
      </div>
      <Card title="Booking value by month" sub="Counted in the month the guest checks out">
        <div className="bars">
          {rows.map((r) => (
            <button key={r.m} className="bar" aria-label={`${fmtMonth(r.m)}: ${inr(r.gross)} from ${plural(r.stays.length, "stay")}`}>
              {/* 88% leaves headroom for the label above the tallest bar */}
              <span style={{ fontSize: 13, fontWeight: 800, color: "var(--ink)", marginBottom: 4 }}>{inr(r.gross)}</span>
              <i style={{ height: `${(r.gross / max) * 88}%` }} />
              <span className="tip-box"><b>{fmtMonth(r.m)}</b><br />{plural(r.stays.length, "stay")}, {plural(r.nights, "night")}<br />You keep {inr(r.net)}</span>
            </button>
          ))}
        </div>
        <div className="bar-lab" aria-hidden>{rows.map((r) => <span key={r.m}>{fmtMonth(r.m).slice(0, 3)}{r.m === THIS_MONTH && <><br />so far</>}</span>)}</div>
      </Card>
      <div className="split">
        <Card title="Month by month">
          <Table>
            <thead><tr><th>Month</th><th className="r">Stays</th><th className="r">Booking value</th><th className="r">Commission</th><th className="r">You keep</th></tr></thead>
            <tbody>{[...rows].reverse().map((r) => <tr key={r.m}><td>{fmtMonth(r.m)}</td><td className="r">{r.stays.length}</td><td className="r">{inr(r.gross)}</td><td className="r">{inr(r.fee)}</td><td className="r">{inr(r.net)}</td></tr>)}</tbody>
            <tfoot><tr><td>Total</td><td className="r">{t.stays}</td><td className="r">{inr(t.gross)}</td><td className="r">{inr(t.fee)}</td><td className="r">{inr(t.net)}</td></tr></tfoot>
          </Table>
        </Card>
        <Card title="By room type">
          {byRoom.map((r) => (
            <div key={r.name} style={{ marginBottom: 16 }}>
              <div className="row-wrap" style={{ justifyContent: "space-between" }}><b>{r.name}</b><span>{inr(r.total)}</span></div>
              <div className="prog" style={{ marginTop: 6 }} aria-hidden><span style={{ width: `${t.gross ? (r.total / t.gross) * 100 : 0}%` }} /></div>
              <span className="hint">{t.gross ? Math.round((r.total / t.gross) * 100) : 0}% of booking value</span>
            </div>
          ))}
        </Card>
      </div>
    </Page>
  );
}
