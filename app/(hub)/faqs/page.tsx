"use client";
import Link from "next/link";
import { useState } from "react";
import { Empty, Page } from "@/components/hub/ui";
import { BuildingIcon, CalendarIcon, ChevronDown, ChevronRight, FinanceIcon, LockIcon, SearchIcon, UserIcon } from "@/components/Icons";
import { BRAND } from "@/lib/brand";
import { COMMISSION, plural } from "@/lib/hub";
import { MIN_PHOTOS } from "@/lib/listing";

type Faq = { q: string; a: string; href?: string; link?: string };
const ICONS: Record<string, React.ReactNode> = {
  "Adding a property": <BuildingIcon size={18} />,
  "Calendar and prices": <CalendarIcon size={18} />,
  "Reservations and guests": <UserIcon size={18} />,
  Money: <FinanceIcon size={18} />,
  "Your information": <LockIcon size={18} />,
};
const slug = (t: string) => t.toLowerCase().replace(/[^a-z]+/g, "-");
const GROUPS: { title: string; items: Faq[] }[] = [
  { title: "Adding a property", items: [
    { q: "How do I add a property?", a: "Choose Add new property and answer the questions in each step. At the end you can check everything before you add it.", href: "/list-property", link: "Add a property" },
    { q: "Can I stop and finish later?", a: "Yes. Your answers are kept as you go. When you open Add new property again in the same browser, choose Continue where you left off." },
    { q: "Where do I find a property after I add it?", a: "Under My properties. Choose View details to see every answer and photo.", href: "/properties", link: "Open My properties" },
    { q: "How many photos do I need?", a: `At least ${MIN_PHOTOS}. The first photo is the main one.` },
    { q: "Can I change a property after adding it?", a: "Not yet. For now, remove the property and add it again with the right details." },
    { q: "Why can't I see my new property on another device?", a: "Properties are saved only in the browser you used to add them. Another browser or device won't show them, and clearing your browser data removes them." },
  ] },
  { title: "Calendar and prices", items: [
    { q: "How do I close dates so nobody can book?", a: "Open the Open/close rooms page, pick the rooms and dates, and close them. You can open them again at any time.", href: "/pricing/open-close", link: "Open or close rooms" },
    { q: "How do I change the price for certain days?", a: "Select the days in your calendar and enter a new price.", href: "/pricing/calendar", link: "Open the calendar" },
    { q: "Can I charge less when fewer people stay?", a: "Yes. Pricing per guest lets you set a different price depending on how many people stay.", href: "/pricing/per-guest", link: "Set prices per guest" },
    { q: "Why does the calendar show a different property?", a: "Calendar, reservations, inbox and finance currently show one sample property, so you can try the tools. Properties you add yourself appear only under My properties." },
  ] },
  { title: "Reservations and guests", items: [
    { q: "Where do I see upcoming guests?", a: "Reservations lists every booking with its dates, guest and price.", href: "/reservations", link: "See reservations" },
    { q: "How do I reply to a guest?", a: "Open Reservation messages in your inbox and choose the conversation.", href: "/inbox/reservations", link: "Open messages" },
    { q: "How do I change my cancellation rules?", a: "You can edit them under Reservation policies.", href: "/property/reservation-policies", link: "Edit the rules" },
  ] },
  { title: "Money", items: [
    { q: `How much does ${BRAND} charge?`, a: `${COMMISSION * 100}% of the booking value, on stays that go ahead. Cancelled bookings and no-shows carry no commission.` },
    { q: "Where are my invoices?", a: "Under Finance, then Invoices. There is one for each month.", href: "/finance/invoices", link: "See invoices" },
    { q: "How do I choose when I get paid?", a: "In Finance settings you can choose monthly or weekly payouts, and a bank transfer or UPI.", href: "/finance/settings", link: "Open Finance settings" },
    { q: "Something on my statement looks wrong. What do I do?", a: "Find the booking on your Reservations statement and report a problem with it.", href: "/finance/statement", link: "Open the statement" },
  ] },
  { title: "Your information", items: [
    { q: "What do you store about me?", a: "Everything you enter stays in your own browser. The privacy statement lists what is kept and for how long.", href: "/privacy", link: "Read the privacy statement" },
    { q: "Why did my changes disappear after a refresh?", a: "Changes to the sample property last only until you refresh the page. Properties you add under My properties are kept." },
  ] },
];

export default function FaqsPage() {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = GROUPS
    .map((g) => ({ ...g, items: g.items.filter((f) => words.every((w) => `${g.title} ${f.q} ${f.a}`.toLowerCase().includes(w))) }))
    .filter((g) => g.items.length);
  const found = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <Page section="Help" title="Frequently asked questions" lead="Quick answers about listing, prices, guests and payments.">
      <div className="faq">
        <section className="faq-hero">
          <div className="faq-search">
            <SearchIcon size={20} />
            <input type="search" aria-label="Search the questions" placeholder="Search, for example photos or invoice" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <p className="faq-status" role="status">{words.length > 0 ? plural(found, "answer") : `${GROUPS.reduce((n, g) => n + g.items.length, 0)} answers in ${GROUPS.length} topics`}</p>
          <nav className="faq-topics" aria-label="Topics">
            {GROUPS.map((g) => <a key={g.title} href={`#${slug(g.title)}`}>{ICONS[g.title]}{g.title}</a>)}
          </nav>
        </section>

        <div className="faq-body">
          <aside className="faq-nav" aria-label="Jump to a topic">
            {groups.map((g) => (
              <a key={g.title} href={`#${slug(g.title)}`}>
                <span className="ic">{ICONS[g.title]}</span>
                <span className="grow">{g.title}</span>
                <b>{g.items.length}</b>
              </a>
            ))}
          </aside>

          <div className="faq-groups">
            {groups.map((g) => (
              <section key={g.title} id={slug(g.title)} className="faq-card">
                <header>
                  <span className="ic">{ICONS[g.title]}</span>
                  <h2>{g.title}</h2>
                  <span className="count">{plural(g.items.length, "question")}</span>
                </header>
                <div className="faq-list">
                  {g.items.map((f) => (
                    // Keyed on searching, so results open while you search and close again after
                    <details key={`${f.q}${words.length > 0}`} open={words.length > 0}>
                      <summary>{f.q}<span className="chev" aria-hidden="true"><ChevronDown size={16} /></span></summary>
                      <div><p>{f.a}</p>{f.href && <Link href={f.href} className="faq-go">{f.link}<ChevronRight size={14} /></Link>}</div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
            {!found && <div className="card"><Empty title="No answers match your search" text="Try a shorter or different word." /></div>}
          </div>
        </div>
      </div>
    </Page>
  );
}
