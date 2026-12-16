"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Empty, Page, Segmented } from "@/components/hub/ui";
import { fmtShort, roomName, type Thread } from "@/lib/hub";

export default function ReservationMessagesPage() {
  const { state, set } = useHub();
  const [filter, setFilter] = useState<"open" | "all">("open");
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState("");

  const waiting = (t: Thread) => !t.done && t.msgs[t.msgs.length - 1].from === "guest";
  const resOf = (t: Thread) => state.reservations.find((r) => r.id === t.reservation)!;
  // The open conversation stays listed after you reply, so it doesn't vanish mid-task.
  const list = state.threads.filter((t) => filter === "all" || waiting(t) || t.id === openId);
  const t = state.threads.find((x) => x.id === openId);
  const r = t && resOf(t);
  const first = r?.guest.split(" ")[0];
  const p = state.policies;
  const quick = [
    { label: "Check-in times", text: `Hi ${first}, check-in is from ${p.inFrom} to ${p.inTo}. Let us know if you'll arrive later and we'll arrange it.` },
    { label: "Parking", text: state.facilities.includes("Parking") ? `Hi ${first}, yes, there is parking at the property.` : `Hi ${first}, we don't have parking at the property, but we can suggest somewhere nearby.` },
    { label: "Thank you", text: `Hi ${first}, thank you for your message. We look forward to welcoming you.` },
  ];

  const edit = (id: string, f: (t: Thread) => Thread, toast?: string) => set("threads", (l) => l.map((x) => (x.id === id ? f(x) : x)), toast);
  function open(x: Thread) {
    setOpenId(x.id); setText("");
    if (x.unread) edit(x.id, (y) => ({ ...y, unread: false }));
  }
  function send() {
    if (!t || !text.trim()) return;
    edit(t.id, (y) => ({ ...y, done: false, msgs: [...y.msgs, { from: "you", text: text.trim(), at: "Just now" }] }), "Reply sent");
    setText("");
  }

  return (
    <Page section="Inbox" title="Reservation messages" sample lead="Messages from guests who have booked with you.">
      <div className="card inbox">
        <div className="inbox-list">
          <div className="pad"><Segmented label="Filter messages" value={filter} onChange={setFilter} options={[{ value: "open", label: `Needs a reply (${state.threads.filter(waiting).length})` }, { value: "all", label: "All" }]} /></div>
          {!list.length && <Empty title="All caught up" text="No guests are waiting for a reply." />}
          {list.map((x) => (
            <button key={x.id} className={`thread ${x.id === openId ? "on" : ""} ${x.unread ? "unread" : ""}`} aria-current={x.id === openId} onClick={() => open(x)}>
              <span className="avatar" aria-hidden>{resOf(x).guest[0]}</span>
              <span className="grow">
                <b>{resOf(x).guest}</b>
                <span className="t">{x.msgs[x.msgs.length - 1].from === "you" && "You: "}{x.msgs[x.msgs.length - 1].text}</span>
                <small className="muted">{x.msgs[x.msgs.length - 1].at}</small>
              </span>
              {x.unread && <span className="unread-dot" role="img" aria-label="Unread" />}
            </button>
          ))}
        </div>
        {!t || !r ? <div className="convo" style={{ justifyContent: "center" }}><Empty title="Choose a conversation" text="Select a guest to read and answer their message." /></div> : (
          <div className="convo">
            <header>
              <div className="grow"><b>{r.guest}</b><small>{roomName(state, r.room)}, {fmtShort(r.from)} to {fmtShort(r.to)}. Booking {r.id}</small></div>
              {waiting(t) && <button className="btn btn-ghost btn-sm" onClick={() => edit(t.id, (y) => ({ ...y, done: true }), "Marked as no reply needed")}>No reply needed</button>}
            </header>
            <div className="msgs" role="log" aria-label={`Conversation with ${r.guest}`}>
              {t.msgs.map((m, i) => <div key={i} className={`bub ${m.from}`}>{m.text}<small>{m.from === "you" ? "You, " : ""}{m.at}</small></div>)}
            </div>
            <div className="reply">
              <div className="row-wrap">{quick.map((q) => <button key={q.label} className="chip" onClick={() => setText(q.text)}>{q.label}</button>)}</div>
              <textarea className="input" aria-label={`Reply to ${r.guest}`} placeholder={`Write to ${first}`} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
              <button className="btn btn-primary btn-sm" disabled={!text.trim()} onClick={send}>Send reply</button>
            </div>
          </div>
        )}
      </div>
    </Page>
  );
}
