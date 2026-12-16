"use client";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Empty, Page, Segmented } from "@/components/hub/ui";
import { fmtDate, type Question } from "@/lib/hub";

export default function GuestQaPage() {
  const { state, set } = useHub();
  const [tab, setTab] = useState<Question["status"]>("open");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);

  const count = (s: Question["status"]) => state.questions.filter((q) => q.status === s).length;
  const list = state.questions.filter((q) => q.status === tab);
  const edit = (id: string, p: Partial<Question>, toast: string) => {
    set("questions", (l) => l.map((q) => (q.id === id ? { ...q, ...p } : q)), toast);
    setEditing(null);
  };

  return (
    <Page section="Inbox" title="Guest Q&A" sample lead="Questions people ask before they book. Your answers appear on your property page for everyone.">
      <div><Segmented label="Filter questions" value={tab} onChange={(t) => { setTab(t); setEditing(null); }} options={[{ value: "open", label: `To answer (${count("open")})` }, { value: "published", label: `Published (${count("published")})` }, { value: "declined", label: `Declined (${count("declined")})` }]} /></div>
      {!list.length && <Card><Empty title={tab === "open" ? "All questions answered" : tab === "published" ? "No published answers" : "No declined questions"} text={tab === "open" ? "New questions appear here." : undefined} /></Card>}
      {list.map((q) => {
        const writing = q.status === "open" || editing === q.id;
        const text = drafts[q.id] ?? q.answer;
        return (
          <Card key={q.id} title={q.text} sub={`${q.guest}, ${fmtDate(q.date)}`}>
            {writing ? (
              <>
                <textarea className="input" aria-label={`Answer to: ${q.text}`} maxLength={500} placeholder="Keep it short, and leave out phone numbers and email addresses." value={text} onChange={(e) => setDrafts({ ...drafts, [q.id]: e.target.value })} />
                <div className="row-wrap" style={{ marginTop: 12 }}>
                  <button className="btn btn-primary btn-sm" disabled={!text.trim()} onClick={() => edit(q.id, { answer: text.trim(), status: "published" }, "Answer published")}>Publish answer</button>
                  {q.status === "open"
                    ? <button className="btn btn-ghost btn-sm" onClick={() => edit(q.id, { status: "declined" }, "Question declined")}>Decline</button>
                    : <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setDrafts({ ...drafts, [q.id]: q.answer }); }}>Cancel</button>}
                </div>
              </>
            ) : q.status === "published" ? (
              <>
                <div className="prose"><p>{q.answer}</p></div>
                <div className="row-wrap" style={{ marginTop: 14 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(q.id)}>Edit answer</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => edit(q.id, { status: "open" }, "Answer taken off your page")}>Unpublish</button>
                </div>
              </>
            ) : <button className="btn btn-ghost btn-sm" onClick={() => edit(q.id, { status: "open" }, "Question moved back")}>Answer this after all</button>}
          </Card>
        );
      })}
    </Page>
  );
}
