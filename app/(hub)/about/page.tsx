import Link from "next/link";
import { Page } from "@/components/hub/ui";
import Logo from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { COMMISSION, inr } from "@/lib/hub";

export const metadata = { title: `About Us · ${BRAND}` };

const JOBS = [
  { title: "List your place", text: "Apartments, homes, hotels and places that don't fit a category. Answer one question at a time, and stop whenever you like.", href: "/list-property", link: "Add a property" },
  { title: "Set prices and dates", text: "Open and close nights, change a price for a single day, and offer lower rates for longer stays or phone bookings.", href: "/pricing/calendar", link: "Open the calendar" },
  { title: "Look after guests", text: "See who is arriving, reply to messages, and answer questions before people book.", href: "/reservations", link: "See reservations" },
  { title: "Follow the money", text: "Check what each stay earned, what commission was taken, and what is left for you.", href: "/finance/overview", link: "See your finances" },
];

const EXAMPLE = 3000;

export default function AboutPage() {
  return (
    <Page section="About Us" title={`What ${BRAND} is for`} lead="Who we build for, and how it works.">
      <section className="ab-hero">
        <p>A small place deserves the same good tools as a big hotel. {BRAND} Partner Hub puts them in one calm, simple place.</p>
        <Logo tone="light" height={120} />
      </section>

      <section className="ab-sec">
        <h2>What you can do here</h2>
        <ul className="ab-jobs">
          {JOBS.map((j) => <li key={j.href}><h3>{j.title}</h3><p>{j.text}</p><Link href={j.href}>{j.link}</Link></li>)}
        </ul>
      </section>

      <section className="ab-sec ab-split">
        <div>
          <h2>How we earn</h2>
          <p>We take a {COMMISSION * 100}% commission on stays that go ahead. If a booking is cancelled or the guest never arrives, you pay no commission on it.</p>
        </div>
        <dl className="pd-rows">
          <div><dt>Guest pays for one night</dt><dd>{inr(EXAMPLE)}</dd></div>
          <div><dt>{BRAND} commission</dt><dd>−{inr(EXAMPLE * COMMISSION)}</dd></div>
          <div><dt>You keep</dt><dd>{inr(EXAMPLE * (1 - COMMISSION))}</dd></div>
        </dl>
      </section>

      <section className="ab-sec ab-split">
        <div>
          <h2>Still have a question?</h2>
          <p>Most answers are in the FAQs. You can also read exactly what we store and why.</p>
        </div>
        <div className="row-wrap">
          <Link href="/faqs" className="btn btn-primary btn-sm">Read the FAQs</Link>
          <Link href="/privacy" className="btn btn-ghost btn-sm">Privacy and cookies</Link>
        </div>
      </section>
    </Page>
  );
}
