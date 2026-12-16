"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, downloadCsv, Empty, Modal, Page, Segmented, Stat, Table } from "@/components/hub/ui";
import { BRAND } from "@/lib/brand";
import { addMonths, COMMISSION, fmtDate, fmtMonth, inr, lastMonths, plural, roomName, stayedIn, sum, TODAY } from "@/lib/hub";

export default function InvoicesPage() {
  const { state } = useHub();
  const [show, setShow] = useState<"all" | "due" | "paid">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  // One invoice per finished month, issued on the 3rd and due on the 17th of the next month.
  const invoices = lastMonths(7).slice(0, -1).map((month) => {
    const stays = stayedIn(state, month);
    const next = addMonths(month, 1);
    const due = `${next}-17`;
    return { id: `NK-${month.replace("-", "")}`, month, stays, issued: `${next}-03`, due, amount: Math.round(sum(stays) * COMMISSION), paid: due < TODAY };
  }).filter((i) => i.amount > 0).reverse();
  const list = invoices.filter((i) => show === "all" || i.paid === (show === "paid"));
  const unpaid = invoices.filter((i) => !i.paid);
  const inv = invoices.find((i) => i.id === openId);
  const f = state.finance;

  const csv = (i: (typeof invoices)[number]) => downloadCsv(`${i.id}.csv`, [
    ["Booking number", "Guest", "Check-in", "Check-out", "Booking value (INR)", "Commission (INR)"],
    ...i.stays.map((r) => [r.id, r.guest, r.from, r.to, r.total, Math.round(r.total * COMMISSION)]),
    ["Total", "", "", "", sum(i.stays), i.amount],
  ]);

  return (
    <Page section="Finance" title="Invoices" sample lead="Each month we invoice commission on stays that have ended.">
      <div className="stat-row">
        <Stat label="To pay now" value={inr(unpaid.reduce((a, i) => a + i.amount, 0))} sub={unpaid.length ? `Due ${fmtDate(unpaid[0].due)}` : "Nothing due"} />
        <Stat label="Paid in the last 6 months" value={inr(invoices.filter((i) => i.paid).reduce((a, i) => a + i.amount, 0))} />
        <Stat label="Commission rate" value={`${COMMISSION * 100}%`} />
      </div>
      <Card title="Your invoices" aside={<Segmented label="Filter invoices" value={show} onChange={setShow} options={[{ value: "all", label: "All" }, { value: "due", label: "To pay" }, { value: "paid", label: "Paid" }]} />}>
        {!list.length ? <Empty title="No invoices here" /> : (
          <Table>
            <thead><tr><th>Invoice</th><th>Period</th><th>Issued</th><th>Due</th><th>Status</th><th className="r">Amount</th><th /></tr></thead>
            <tbody>
              {list.map((i) => (
                <tr key={i.id}>
                  <td><b>{i.id}</b></td><td className="nowrap">{fmtMonth(i.month)}</td><td className="nowrap">{fmtDate(i.issued)}</td><td className="nowrap">{fmtDate(i.due)}</td>
                  <td><span className={`pill ${i.paid ? "pill-green" : "pill-amber"}`}>{i.paid ? "Paid" : "To pay"}</span></td>
                  <td className="r">{inr(i.amount)}</td>
                  <td className="r"><button className="link-btn" aria-label={`View invoice ${i.id}`} onClick={() => setOpenId(i.id)}>View</button> <button className="link-btn" style={{ marginLeft: 12 }} aria-label={`Download ${i.id}`} onClick={() => csv(i)}>Download</button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      {inv && (
        <Modal title={`Invoice ${inv.id}`} onClose={() => setOpenId(null)} footer={<><button className="btn btn-ghost btn-sm" onClick={() => csv(inv)}>Download</button><button className="btn btn-primary btn-sm" onClick={() => window.print()}>Print</button></>}>
          <dl className="kv" style={{ marginBottom: 20 }}>
            <dt>From</dt><dd>{BRAND}</dd>
            <dt>To</dt><dd>{f.company || state.tax.legalName || state.general.name}{f.address && <>, {f.address}</>}</dd>
            {state.tax.registered === "yes" && <><dt>Tax number</dt><dd>{state.tax.number}</dd></>}
            <dt>Period</dt><dd>{fmtMonth(inv.month)}, {plural(inv.stays.length, "stay")}</dd>
            <dt>Due</dt><dd>{fmtDate(inv.due)}</dd>
          </dl>
          <Table>
            <thead><tr><th>Booking</th><th className="r">Value</th><th className="r">Commission</th></tr></thead>
            <tbody>{inv.stays.map((r) => <tr key={r.id}><td>{r.guest}<small>{roomName(state, r.room)}, out {fmtDate(r.to)}</small></td><td className="r">{inr(r.total)}</td><td className="r">{inr(r.total * COMMISSION)}</td></tr>)}</tbody>
            <tfoot><tr><td>Total</td><td className="r">{inr(sum(inv.stays))}</td><td className="r">{inr(inv.amount)}</td></tr></tfoot>
          </Table>
        </Modal>
      )}
    </Page>
  );
}
