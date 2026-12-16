"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AuthShell from "@/components/AuthShell";
import { COUNTRIES } from "@/components/Flags";
import { CheckIcon, LockIcon, MailIcon, UserIcon } from "@/components/Icons";
import { accountExists, saveAccount } from "@/lib/account";
import { BRAND } from "@/lib/brand";

const DIAL: Record<string, string> = {
  AT: "43", BH: "973", BD: "880", BE: "32", DK: "45", FI: "358", FR: "33", DE: "49", IN: "91", ID: "62", IE: "353", IT: "39", JP: "81", KW: "965",
  NL: "31", NO: "47", PL: "48", QA: "974", ES: "34", SE: "46", CH: "41", TH: "66", TR: "90", AE: "971", GB: "44", US: "1", VN: "84",
};
const STEPS = [
  { title: "Create your partner account", sub: "Start with your email. You will use it to sign in." },
  { title: "Tell us about you", sub: "We use this to contact you about your property." },
  { title: "Choose a password", sub: "Make it long, and different from your other passwords." },
];
const RULES: [string, (p: string) => boolean][] = [
  ["At least 10 characters", (p) => p.length >= 10],
  ["At least one letter", (p) => /\p{L}/u.test(p)],
  ["At least one number", (p) => /\d/.test(p)],
];
const EMPTY = { email: "", first: "", last: "", dial: "IN", phone: "", password: "", again: "" };
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form | "form", React.ReactNode>>;

export default function SignUpPage() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [show, setShow] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const done = step === STEPS.length;

  // Start the phone code from the country picked at the top of the page.
  useEffect(() => {
    try {
      const c = localStorage.getItem("nook-country");
      if (c && DIAL[c]) setF((x) => ({ ...x, dial: c }));
    } catch { /* storage blocked: keep the default */ }
  }, []);
  useEffect(() => { if (step === STEPS.length) heading.current?.focus(); else form.current?.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus(); }, [step]);

  const change = (k: keyof Form, v: string) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined, form: undefined })); };

  function check(): Errors {
    const e: Errors = {};
    if (step === 0) {
      if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address";
      else if (accountExists(f.email)) e.email = <>This email already has an account. <Link href="/sign-in">Sign in instead</Link></>;
    } else if (step === 1) {
      const n = f.phone.replace(/\D/g, "").length;
      if (!f.first.trim()) e.first = "Enter your first name";
      if (!f.last.trim()) e.last = "Enter your last name";
      if (/[^\d\s()-]/.test(f.phone) || (f.dial === "IN" ? n !== 10 : n < 6 || n > 14)) e.phone = f.dial === "IN" ? "Enter a 10-digit phone number" : "Enter a valid phone number, without the country code";
    } else {
      if (!RULES.every(([, ok]) => ok(f.password))) e.password = "Your password needs everything in the list below";
      else if (f.password !== f.again) e.again = "The two passwords don't match";
    }
    return e;
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = check();
    setErrors(e);
    const bad = Object.keys(e)[0];
    if (bad) { document.getElementById(bad)?.focus(); return; }
    if (step < 2) { setStep(step + 1); return; }
    const saved = saveAccount({ first: f.first.trim(), last: f.last.trim(), email: f.email.trim(), phone: `+${DIAL[f.dial]} ${f.phone.trim()}`, signedIn: true });
    if (!saved) { setErrors({ form: "Your browser blocked saving the account. Leave private browsing and try again." }); return; }
    setF((x) => ({ ...x, password: "", again: "" }));
    setStep(3);
  }

  const input = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, icon?: React.ReactNode, after?: React.ReactNode) => (
    <div className="field">
      <label htmlFor={k}>{label}</label>
      <div className={icon ? "input-icon" : "input-wrap"}>
        {icon}
        <input id={k} className={`input ${errors[k] ? "input-error" : ""}`} value={f[k]} onChange={(e) => change(k, e.target.value)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-error` : undefined} {...props} />
        {after}
      </div>
      {errors[k] && <span id={`${k}-error`} className="error-text" role="alert">{errors[k]}</span>}
    </div>
  );

  if (done) return (
    <AuthShell>
      <span className="su-done"><CheckIcon size={30} /></span>
      <h1 ref={heading} tabIndex={-1}>Welcome to {BRAND}, {f.first.trim()}</h1>
      <p className="sub">Your account is ready. Next time, sign in with <b>{f.email.trim()}</b>.</p>
      <div className="su-next">
        <Link href="/list-property" className="btn btn-primary btn-block">List your first property</Link>
        <Link href="/dashboard" className="btn btn-ghost btn-block">Go to the dashboard</Link>
      </div>
    </AuthShell>
  );

  return (
    <AuthShell>
      <div className="su-steps">
        <p className="eyebrow">Step {step + 1} of {STEPS.length}</p>
        <div aria-hidden="true">{STEPS.map((s, i) => <span key={s.title} className={i <= step ? "on" : ""} />)}</div>
      </div>
      <h1>{STEPS[step].title}</h1>
      <p className="sub">{STEPS[step].sub}</p>

      {step > 0 && (
        <div className="who">
          <span className="av">{(f.first || f.email).trim().slice(0, 1)}</span>
          <b>{f.email.trim()}</b>
          <button type="button" className="link-btn" onClick={() => { setErrors({}); setStep(0); }}>Change</button>
        </div>
      )}

      <form ref={form} onSubmit={submit} noValidate>
        {step === 0 && input("email", "Email address", { type: "email", autoComplete: "email", placeholder: "you@example.com" }, <MailIcon size={18} />)}

        {step === 1 && (
          <>
            <div className="su-two">
              {input("first", "First name", { autoComplete: "given-name", maxLength: 40 }, <UserIcon size={18} />)}
              {input("last", "Last name", { autoComplete: "family-name", maxLength: 40 })}
            </div>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <div className="su-phone">
                <select className="select" aria-label="Country code" value={f.dial} onChange={(e) => change("dial", e.target.value)}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} (+{DIAL[c.code]})</option>)}
                </select>
                <input id="phone" type="tel" autoComplete="tel-national" maxLength={18} className={`input ${errors.phone ? "input-error" : ""}`} value={f.phone} onChange={(e) => change("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
              </div>
              {errors.phone && <span id="phone-error" className="error-text" role="alert">{errors.phone}</span>}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <input type="hidden" name="username" autoComplete="username" value={f.email} readOnly />
            {input("password", "Password", { type: show ? "text" : "password", autoComplete: "new-password" }, <LockIcon size={18} />, <button type="button" className="link-btn su-show" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>)}
            <ul className="su-rules">
              {RULES.map(([text, ok]) => <li key={text} className={ok(f.password) ? "ok" : ""}><CheckIcon size={14} />{text}<span className="sr-only">{ok(f.password) ? ", done" : ", not yet"}</span></li>)}
            </ul>
            {input("again", "Type it again", { type: show ? "text" : "password", autoComplete: "new-password" }, <LockIcon size={18} />)}
            <p className="hint su-note">This is a demo, so your password is not saved or sent anywhere. Please don&apos;t use one from another site.</p>
          </>
        )}

        {errors.form && <p className="error-text su-note" role="alert">{errors.form}</p>}
        <button className="btn btn-primary btn-block" type="submit">{step < 2 ? "Continue" : "Create account"}</button>
        {step > 0 && <button className="btn btn-ghost btn-block su-back" type="button" onClick={() => { setErrors({}); setStep(step - 1); }}>Back</button>}
      </form>

      {step === 0 && (
        <>
          <div className="divider">Already a partner?</div>
          <Link href="/sign-in" className="btn btn-ghost btn-block">Sign in</Link>
          <p className="hint" style={{ textAlign: "center", marginTop: 16 }}>
            Do you have questions about your property or the extranet? Visit <a href="#">Partner Help</a>.
          </p>
        </>
      )}
    </AuthShell>
  );
}
