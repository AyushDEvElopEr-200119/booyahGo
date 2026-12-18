import Link from "next/link";
import { BRAND } from "@/lib/brand";
import Logo from "./Logo";
import CountryPicker from "./CountryPicker";
import AuthMotion from "./AuthMotion";
import SmoothScroll from "./SmoothScroll";
import { CalendarIcon, QuickIcon, UserIcon } from "./Icons";
import "./auth.css";

/** Looping background video for the left panel (muted, no sound needed). POSTER shows while it loads, if it fails, or for reduced motion. */
// Clip: "Dynamic Ocean Waves Captured from Above" by nehayaldesin, Pexels (free license), video 29285421.
// Re-encoded to 720p/30fps with no audio and a crossfaded seamless loop.
const VIDEO = "/auth-hero.mp4";
const POSTER = "/auth-hero-poster.jpg";

/** Splits a line into masked words so GSAP can slide each one up. */
function Words({ text }: { text: string }) {
  return <>{text.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="au-w"><span>{w}</span></span></span>)}</>;
}

const POINTS = [
  { icon: <QuickIcon size={16} />, t: "List in minutes with a guided setup" },
  { icon: <CalendarIcon size={16} />, t: "Instant bookings, no back-and-forth" },
  { icon: <UserIcon size={16} />, t: "Partner support whenever you need it" },
];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthMotion>
      <SmoothScroll />

      {/* ---------- Video side ---------- */}
      <aside className="au-photo">
        <div className="au-photo-img" style={{ backgroundImage: `url(${POSTER})` }} aria-hidden="true">
          <video className="au-video" src={VIDEO} poster={POSTER} autoPlay muted loop playsInline preload="auto" />
        </div>
        <div className="au-photo-shade" aria-hidden="true" />

        <div className="au-story">
          <span className="au-pill"><i />Partner Hub</span>
          <h2 className="au-title">
            <Words text="Your property," /><br />
            <span className="au-accent"><Words text="beautifully" /></span> <Words text="managed." />
          </h2>
          <p className="au-lead">List your place, keep your calendar in sync and welcome guests, all from one calm, simple hub.</p>
          <ul className="au-points">
            {POINTS.map((p) => <li key={p.t}><span>{p.icon}</span>{p.t}</li>)}
          </ul>
        </div>
      </aside>

      {/* ---------- Form side ---------- */}
      <main className="au-pane">
        <div className="au-top">
          <Link href="/sign-in" className="au-logo" aria-label={`${BRAND} home`}><Logo height={52} /></Link>
          <CountryPicker look="named" start="IN" />
          <Link href="/sign-in/help" className="chip">Help</Link>
        </div>
        <div className="auth-form">{children}</div>
        <AuthLegal />
      </main>
    </AuthMotion>
  );
}

export function AuthLegal() {
  return (
    <div className="auth-legal">
      <p>
        By signing in or creating an account, you agree with our <a href="#">Terms &amp; conditions</a> and{" "}
        <Link href="/privacy">Privacy notice</Link>
      </p>
      <p>All rights reserved. Copyright (2006 - {new Date().getFullYear()}) - {BRAND}™</p>
    </div>
  );
}
