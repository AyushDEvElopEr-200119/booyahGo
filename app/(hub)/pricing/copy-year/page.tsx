"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Chip, Choices, Field, Num, Page, Select, Switch, Table, toggle } from "@/components/hub/ui";
import { addDays, dayInfo, dayKey, inr, MONTHS, plural, range, TODAY, type Day } from "@/lib/hub";

const YEAR = +TODAY.slice(0, 4);

export default function CopyYearPage() {
  const { state, set } = useHub();
  const [source, setSource] = useState(String(YEAR));
  const [align, setAlign] = useState<"weekday" | "date">("weekday");
  const [dir, setDir] = useState<"up" | "down">("up");
  const [pct, setPct] = useState(5);
  const [what, setWhat] = useState({ price: true, open: true, minStay: true });
  const [rooms, setRooms] = useState<string[]>(state.rooms.map((r) => r.id));
  const [done, setDone] = useState("");

  const target = +source + 1;
  const factor = 1 + ((dir === "up" ? 1 : -1) * pct) / 100;

  // Each target date maps to a source date: same weekday (364 days back) or same calendar date.
  const plan = useMemo(() => {
    const out: { key: string; month: number; before: number; patch: Day }[] = [];
    const picked = state.rooms.filter((r) => rooms.includes(r.id));
    for (const date of range(`${target}-01-01`, `${target}-12-31`)) {
      const sameDate = `${source}${date.slice(4)}`;
      const from = align === "weekday" ? addDays(date, -364) : date.endsWith("02-29") ? `${source}-02-28` : sameDate;
      for (const r of picked) {
        const d = dayInfo(state, r, from);
        const patch: Day = {};
        if (what.price) patch.price = Math.max(1, Math.round(d.price * factor));
        if (what.open) patch.open = d.open;
        if (what.minStay) patch.minStay = d.minStay;
        out.push({ key: dayKey(r.id, date), month: +date.slice(5, 7) - 1, before: d.price, patch });
      }
    }
    return out;
  }, [state, rooms, source, target, align, factor, what]);

  const months = MONTHS.map((name, m) => {
    const rows = plan.filter((p) => p.month === m);
    const avg = (f: (p: (typeof plan)[number]) => number) => (rows.length ? rows.reduce((a, p) => a + f(p), 0) / rows.length : 0);
    return { name, before: avg((p) => p.before), after: avg((p) => p.patch.price ?? p.before), closed: rows.filter((p) => p.patch.open === false).length };
  });
  const nothing = !rooms.length || !Object.values(what).some(Boolean);

  function copy() {
    set("days", (days) => {
      const next = { ...days };
      plan.forEach((p) => { next[p.key] = { ...next[p.key], ...p.patch }; });
      return next;
    }, `Calendar copied to ${target}`);
    setDone(String(target));
  }

  return (
    <Page section="Calendar & pricing" title="Copy yearly calendar" lead="Open next year quickly by copying this year's prices, open days and minimum stays.">
      {done && <div className="notice" style={{ margin: 0 }}>Your {done} calendar is filled in. <Link href="/pricing/calendar">Review it in Calendar</Link></div>}
      <div className="split">
        <div className="stack">
          <Card title="What to copy">
            <div className="grid-2">
              <Field label="Copy from"><Select value={source} onChange={setSource} options={[String(YEAR), String(YEAR + 1)]} /></Field>
              <Field label="Copy to"><input className="input" value={target} readOnly /></Field>
            </div>
            <div className="field">
              <span className="label">Match days by</span>
              <Choices cols label="Match days by" value={align} onChange={setAlign} options={[
                { value: "weekday", title: "Day of the week", text: "A Friday is copied to a Friday. Best for weekend prices." },
                { value: "date", title: "Calendar date", text: "24 December is copied to 24 December. Best for holidays." },
              ]} />
            </div>
            <div className="field">
              <span className="label">Rooms</span>
              <div className="row-wrap">{state.rooms.map((r) => <Chip key={r.id} on={rooms.includes(r.id)} onClick={() => setRooms(toggle(rooms, r.id))}>{r.name}</Chip>)}</div>
            </div>
            <Switch on={what.price} onChange={(price) => setWhat({ ...what, price })} label="Prices" />
            {what.price && (
              <div className="row-wrap mt">
                <Select small label="Change prices" value={dir} onChange={(v) => setDir(v as "up" | "down")} options={[{ value: "up", label: "Increase by" }, { value: "down", label: "Decrease by" }]} />
                <span style={{ width: 110 }}><Num label="Percentage" suffix="%" max={50} value={pct} onChange={setPct} /></span>
              </div>
            )}
            <div className="mt" style={{ borderTop: "1px solid var(--line)", paddingTop: 14 }}>
              <Switch on={what.open} onChange={(open) => setWhat({ ...what, open })} label="Open and closed days" />
              <Switch on={what.minStay} onChange={(minStay) => setWhat({ ...what, minStay })} label="Minimum stays" />
            </div>
          </Card>
        </div>

        <div className="stick">
          <Card title={`Preview of ${target}`} sub="Average nightly price">
            <Table>
              <thead><tr><th>Month</th><th className="r">{source}</th><th className="r">{target}</th></tr></thead>
              <tbody>{months.map((m) => <tr key={m.name}><td>{m.name}{m.closed > 0 && <small>{plural(m.closed, "closed night")}</small>}</td><td className="r">{inr(m.before)}</td><td className="r"><b>{inr(m.after)}</b></td></tr>)}</tbody>
            </Table>
          </Card>
          <div className="mt">
            <button className="btn btn-primary btn-block" disabled={nothing} onClick={copy}>Copy to {target}</button>
            <p className="hint" style={{ marginTop: 8 }}>{nothing ? "Choose at least one room and one thing to copy." : `This replaces what you have set for ${target}. Reservations are not copied.`}</p>
          </div>
        </div>
      </div>
    </Page>
  );
}
