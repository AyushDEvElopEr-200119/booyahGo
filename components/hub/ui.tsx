"use client";
import { useEffect, useId, useRef } from "react";
import AccountMenu from "@/components/AccountMenu";
import CountryPicker from "@/components/CountryPicker";
import { CloseIcon } from "@/components/Icons";

/** Page frame: heading bar + content. `sample` flags screens that show made-up bookings or money. */
export function Page({ section, title, lead, actions, sample, children }: { section: string; title: string; lead: string; actions?: React.ReactNode; sample?: boolean; children: React.ReactNode }) {
  return (
    <div className="main">
      <header className="topbar hub-top">
        <div className="hello">
          <div className="eyebrow">{section}{sample && <span className="pill pill-amber">Sample data</span>}</div>
          <h1>{title}</h1>
          <p>{lead}</p>
        </div>
        <div className="top-actions">
          {actions}
          <CountryPicker look="round" start="GB" />
          <AccountMenu />
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}

export function Card({ title, sub, aside, children, className = "" }: { title?: React.ReactNode; sub?: React.ReactNode; aside?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section className={`card hub-card ${className}`}>
      {(title || aside) && (
        <div className="card-head">
          <div>{title && <h2>{title}</h2>}{sub && <p className="muted">{sub}</p>}</div>
          {aside && <div className="card-aside">{aside}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
      {error ? <span className="error-text">{error}</span> : hint && <span className="hint">{hint}</span>}
    </label>
  );
}

/** Whole-number input that never yields NaN. */
export function Num({ value, onChange, min = 0, max = 9999999, prefix, suffix, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; prefix?: string; suffix?: string; label?: string }) {
  return (
    <span className="num-in">
      {prefix && <i>{prefix}</i>}
      <input
        type="number" min={min} max={max} value={value} aria-label={label} onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(Math.min(max, Math.max(min, Math.round(Number(e.target.value) || 0))))}
      />
      {suffix && <i>{suffix}</i>}
    </span>
  );
}

export function Select({ value, onChange, options, label, small }: { value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[]; label?: string; small?: boolean }) {
  return (
    <select className={`select ${small ? "sm" : ""}`} value={value} aria-label={label} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
    </select>
  );
}

export function Switch({ on, onChange, label, sub, hideLabel }: { on: boolean; onChange: (v: boolean) => void; label: string; sub?: string; hideLabel?: boolean }) {
  return (
    <label className="switch">
      {!hideLabel && <span className="grow"><b>{label}</b>{sub && <small>{sub}</small>}</span>}
      <input type="checkbox" role="switch" checked={on} aria-label={label} onChange={(e) => onChange(e.target.checked)} />
      <span className="track" aria-hidden />
    </label>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className={`tchip ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick}>{children}</button>;
}

/** Radio cards sharing one real radio group, so arrow keys work. */
export function Choices<T extends string | number>({ value, onChange, options, label, cols }: { value: T; onChange: (v: T) => void; options: { value: T; title: string; text?: string }[]; label: string; cols?: boolean }) {
  const name = useId();
  return (
    <div className={`choices ${cols ? "cols" : ""}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.value} className={`choice ${value === o.value ? "on" : ""}`}>
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span><b>{o.title}</b>{o.text && <small>{o.text}</small>}</span>
        </label>
      ))}
    </div>
  );
}

export function SaveBar({ dirty, onSave, onReset, problem }: { dirty: boolean; onSave: () => void; onReset: () => void; problem?: string }) {
  if (!dirty) return null;
  return (
    <div className="savebar">
      <span className={problem ? "danger" : ""}>{problem || "You have unsaved changes"}</span>
      <button className="btn btn-ghost btn-sm" onClick={onReset}>Discard</button>
      <button className="btn btn-primary btn-sm" onClick={onSave} disabled={!!problem}>Save changes</button>
    </div>
  );
}

export function Modal({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="modal" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-in">
        <header><h2>{title}</h2><button className="x" aria-label="Close" onClick={onClose}><CloseIcon /></button></header>
        <div>{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </dialog>
  );
}

export const Table = ({ children }: { children: React.ReactNode }) => <div className="table-wrap"><table className="tbl">{children}</table></div>;
export const Empty = ({ title, text }: { title: string; text?: string }) => <div className="empty"><b>{title}</b>{text && <p>{text}</p>}</div>;
export const Stat = ({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) => <div className="card stat"><small>{label}</small><b>{value}</b>{sub && <span className="hint">{sub}</span>}</div>;

export const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function downloadCsv(name: string, rows: (string | number)[][]) {
  // Prefix text that a spreadsheet would otherwise run as a formula.
  const cell = (v: string | number) => `"${String(typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
