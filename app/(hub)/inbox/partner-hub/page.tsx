"use client";
import Link from "next/link";
import { useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Empty, Page, Segmented, Select } from "@/components/hub/ui";
import { ChevronDown } from "@/components/Icons";
import { BRAND } from "@/lib/brand";
import { fmtDate, type HubMessage } from "@/lib/hub";

export default function HubMessagesPage() {
  const { state, set } = useHub();
  const [box, setBox] = useState<"inbox" | "archive">("inbox");
  const [topic, setTopic] = useState("All topics");
  const [openId, setOpenId] = useState<string | null>(null);

  const topics = ["All topics", ...new Set(state.hubMessages.map((m) => m.topic))];
  const list = state.hubMessages.filter((m) => m.archived === (box === "archive") && (topic === "All topics" || m.topic === topic));
  const unread = state.hubMessages.filter((m) => m.unread && !m.archived).length;
  const edit = (id: string, p: Partial<HubMessage>, toast?: string) => set("hubMessages", (l) => l.map((m) => (m.id === id ? { ...m, ...p } : m)), toast);

  return (
    <Page
      section="Inbox" title="Partner Hub messages" sample lead={`News, tips and reminders from ${BRAND}.`}
      actions={unread > 0 && <button className="btn btn-ghost btn-sm" onClick={() => set("hubMessages", (l) => l.map((m) => (m.archived ? m : { ...m, unread: false })), "All messages marked as read")}>Mark all as read</button>}
    >
      <Card aside={<Select small label="Topic" value={topic} onChange={setTopic} options={topics} />} title={<Segmented label="Folder" value={box} onChange={setBox} options={[{ value: "inbox", label: unread ? `Inbox (${unread} unread)` : "Inbox" }, { value: "archive", label: "Archive" }]} />}>
        {!list.length && <Empty title={box === "archive" ? "Nothing archived" : "No messages"} text={topic !== "All topics" ? "Try another topic." : undefined} />}
        {list.map((m) => {
          const open = openId === m.id;
          return (
            <div key={m.id} className="news">
              <button aria-expanded={open} onClick={() => { setOpenId(open ? null : m.id); if (m.unread) edit(m.id, { unread: false }); }}>
                <span className={`unread-dot ${m.unread ? "" : "read"}`} role={m.unread ? "img" : undefined} aria-label={m.unread ? "Unread" : undefined} />
                <span className="grow"><span style={{ fontWeight: m.unread ? 800 : 600 }}>{m.subject}</span><br /><small className="muted">{m.topic}, {fmtDate(m.date)}</small></span>
                <ChevronDown style={{ transform: open ? "rotate(180deg)" : undefined }} />
              </button>
              {open && (
                <div className="body">
                  <p>{m.body}</p>
                  <div className="row-wrap">
                    <Link href={m.href} className="btn btn-primary btn-sm">{m.cta}</Link>
                    <button className="btn btn-ghost btn-sm" onClick={() => { edit(m.id, { archived: !m.archived }, m.archived ? "Moved to inbox" : "Message archived"); setOpenId(null); }}>{m.archived ? "Move to inbox" : "Archive"}</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { edit(m.id, { unread: true }); setOpenId(null); }}>Mark as unread</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </Page>
  );
}
