"use client";
import Link from "next/link";
import { useHub } from "@/components/hub/HubContext";
import { Card, Page } from "@/components/hub/ui";
import { CheckIcon } from "@/components/Icons";
import { plural, scoreTasks } from "@/lib/hub";

export default function PageScorePage() {
  const { state } = useHub();
  const tasks = scoreTasks(state);
  const todo = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);
  const score = done.reduce((a, t) => a + t.pts, 0);

  return (
    <Page section="Property" title="Property page score" lead="A complete page answers guests' questions before they ask.">
      <Card>
        <div className="row-wrap" style={{ gap: 28 }}>
          <p className="bignum">{score}%</p>
          <div style={{ flex: "1 1 240px" }}>
            <b>{todo.length ? `${plural(todo.length, "step")} left to reach 100%` : "Your page is complete"}</b>
            <div className="prog" style={{ marginTop: 10 }} role="img" aria-label={`${score}% complete`}><span style={{ width: `${score}%` }} /></div>
          </div>
        </div>
      </Card>
      {todo.length > 0 && (
        <Card title="To do">
          {todo.map((t) => (
            <div key={t.label} className="taskrow">
              <span className="tick" />
              <div className="grow"><b>{t.label}</b><small>{t.text}</small></div>
              <span className="pill pill-amber">+{t.pts}%</span>
              <Link href={t.href} className="btn btn-primary btn-sm" aria-label={`Start: ${t.label}`}>Start</Link>
            </div>
          ))}
        </Card>
      )}
      {done.length > 0 && (
        <Card title="Done">
          {done.map((t) => (
            <div key={t.label} className="taskrow">
              <span className="tick done"><CheckIcon /></span>
              <div className="grow"><b>{t.label}</b></div>
              <Link href={t.href} aria-label={`Edit: ${t.label}`}>Edit</Link>
            </div>
          ))}
        </Card>
      )}
    </Page>
  );
}
