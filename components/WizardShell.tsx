import Link from "next/link";
import { BRAND } from "@/lib/brand";
import Logo from "./Logo";
import AccountMenu from "./AccountMenu";
import CountryPicker from "./CountryPicker";
import { CheckIcon } from "./Icons";

export const SECTIONS = ["Basic information", "Photos", "Property setup", "Pricing and calendar", "Legal information", "Review and complete"];

export type Progress = {
  /** index of the section in progress */
  current: number;
  /** number of sub-steps in the current section */
  subSteps?: number;
  /** 0-based sub-step currently active */
  subIndex?: number;
  /** sections to flag as needing attention */
  warn?: number[];
};

function Stepper({ current, subSteps = 1, subIndex = 0, warn = [] }: Progress) {
  return (
    <ol className="stepper">
      {SECTIONS.map((s, i) => {
        const done = i < current;
        const cur = i === current;
        const w = !done && !cur && warn.includes(i);
        return (
          <li key={s} className={done ? "done" : cur ? "current" : w ? "warn" : ""} aria-current={cur ? "step" : undefined}>
            <span className="num">{done ? <CheckIcon size={14} /> : i + 1}</span>
            <span className="t">
              {s}
              {done && <small>Completed</small>}
              {cur && <small>Step {subIndex + 1} of {subSteps}</small>}
              {w && <small>Needs attention</small>}
              {cur && subSteps > 1 && (
                <span className="substeps">
                  {Array.from({ length: subSteps }).map((_, j) => (
                    <span key={j} className={j < subIndex ? "ok" : j === subIndex ? "on" : ""} />
                  ))}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function WizardShell({ children, progress }: { children: React.ReactNode; progress: Progress }) {
  const { current, subSteps = 1, subIndex = 0 } = progress;
  return (
    <div className="wz">
      <aside className="rail">
        <Link href="/dashboard" className="brand" aria-label={`${BRAND} home`}><Logo tone="light" height={62} /></Link>
        <h2>List your property</h2>
        <Stepper {...progress} />
        <div className="rail-help">
          <b>Need a hand?</b>
          <p>Our partner team can help you set up your listing.</p>
          <a href="#" className="btn btn-light btn-sm">Contact Partner Help</a>
        </div>
      </aside>

      <section className="wz-main">
        <header className="wz-top">
          <span className="crumb">
            <b>{SECTIONS[current]}</b>{subSteps > 1 && ` · Step ${subIndex + 1} of ${subSteps}`}
          </span>
          <span className="spacer" />
          <CountryPicker look="chip" start="IN" />
          <a href="#" className="chip">Help</a>
          <AccountMenu look="chip" />
          <Link href="/dashboard" className="chip">Save &amp; exit</Link>
        </header>
        {children}
      </section>
    </div>
  );
}
