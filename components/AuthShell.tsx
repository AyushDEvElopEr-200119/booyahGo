import Link from "next/link";
import { BRAND, BRAND_AR } from "@/lib/brand";
import Logo from "./Logo";
import CountryPicker from "./CountryPicker";
import { CheckIcon } from "./Icons";

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-brand">
        <span className="orb o1" /><span className="orb o2" /><span className="orb o3" />
        <Link href="/sign-in" aria-label={`${BRAND} home`} style={{ position: "relative", alignSelf: "flex-start" }}>
          <Logo tone="light" height={88} />
        </Link>
        <h2>Your property, <em>beautifully</em> managed.</h2>
        <p className="lead">List your place, keep your calendar in sync and welcome guests — all from one calm, simple hub.</p>
        <ul>
          <li><span><CheckIcon size={14} /></span>List in minutes with a guided setup</li>
          <li><span><CheckIcon size={14} /></span>Instant bookings, no back-and-forth</li>
          <li><span><CheckIcon size={14} /></span>Partner support whenever you need it</li>
        </ul>
        <p className="ar-tag ar">{BRAND_AR} · شريكك في الضيافة</p>
      </aside>

      <main className="auth-pane">
        <div className="auth-top">
          <CountryPicker look="named" start="IN" />
          <Link href="/sign-in/help" className="chip">Help</Link>
        </div>
        <div className="auth-form">{children}</div>
        <AuthLegal />
      </main>
    </div>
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
