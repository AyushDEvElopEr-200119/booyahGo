"use client";
import Link from "next/link";
import { useHub } from "@/components/hub/HubContext";
import { useAccount } from "@/lib/account";
import AccountMenu from "@/components/AccountMenu";
import CountryPicker from "@/components/CountryPicker";
import { CalendarIcon, CameraIcon, ChevronRight, EyeIcon, PinIcon, SearchIcon } from "@/components/Icons";
import { addDays, COMMISSION, daysInMonth, fmtMonth, fmtShort, inr, nightsOf, plural, roomName, stageOf, stayedIn, sum, THIS_MONTH, TODAY, weekday } from "@/lib/hub";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export default function Dashboard() {
  const account = useAccount();
  const { state } = useHub();
  const g = state.general;
  const photo = state.photos[0]?.url ?? "/property.jpg";

  // Today at a glance
  const live = state.reservations.filter((r) => r.state === "confirmed");
  const arrivingToday = live.filter((r) => r.from === TODAY).length;
  const stayingNow = live.filter((r) => stageOf(r) === "Staying now").length;
  const unread = state.threads.filter((t) => t.unread).length;
  const earned = sum(stayedIn(state, THIS_MONTH)) * (1 - COMMISSION);
  const stats = [
    { label: "Arriving today", value: String(arrivingToday), href: "/reservations" },
    { label: "Staying now", value: String(stayingNow), href: "/reservations" },
    { label: "Unread messages", value: String(unread), href: "/inbox/reservations" },
    { label: "Earned this month", value: inr(earned), href: "/finance/overview" },
  ];

  // Next arrivals
  const arrivals = live.filter((r) => r.from >= TODAY).sort((a, b) => a.from.localeCompare(b.from)).slice(0, 5);

  // This month's calendar: nights with at least one booking
  const first = THIS_MONTH + "-01";
  const lead = weekday(first);
  const monthDays = Array.from({ length: daysInMonth(THIS_MONTH) }, (_, i) => addDays(first, i));
  const bookedNights = (d: string) => live.filter((r) => r.from <= d && r.to > d).length;
  const property = { name: g.name, id: g.id, address: `${g.street}, ${g.postcode} ${g.city}, ${g.country}`, photo };
  const status = g.open ? "Open for bookings" : g.confirmed ? "Closed" : "Not open yet";

  return (
    <div className="main">
      <header className="topbar db-top">
        <div className="hello">
          <span className="eyebrow">Dashboard</span>
          <h1>Welcome back{account && `, ${account.first}`}</h1>
          <p>Here&apos;s what needs your attention today.</p>
        </div>
        <div className="search">
          <SearchIcon size={18} />
          <input placeholder="Search" aria-label="Search" />
        </div>
        <CountryPicker look="round" start="GB" />
        <AccountMenu ping />
      </header>

      <main className="content">
        {/* Property banner: photo with the logo gradient over it */}
        <article className="db-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="db-hero-img" src={property.photo} alt={`${property.name} main photo`} />
          <div className="db-hero-body">
            <div className="db-hero-meta">
              <span className={`db-status ${g.open ? "on" : ""}`}><span className="dot-status" /> {status}</span>
              <span className="db-id">ID {property.id}</span>
            </div>
            <h2>{property.name}</h2>
            <p className="db-addr"><PinIcon size={16} />{property.address}</p>
            <div className="db-hero-actions">
              <Link href="/property/general-info" className="btn db-btn-white">{g.confirmed ? "Manage status" : "Confirm location"}<ChevronRight size={16} /></Link>
              <Link href="/property/descriptions" className="btn db-btn-glass"><EyeIcon size={16} />View property page</Link>
            </div>
          </div>
        </article>

        <section className="db-stats" aria-label="Today at a glance">
          {stats.map((x) => (
            <Link key={x.label} href={x.href} className="db-stat">
              <span className="db-stat-label">{x.label}</span>
              <b>{x.value}</b>
              <ChevronRight size={16} />
            </Link>
          ))}
        </section>

        <div className="db-grid">
          <div className="db-col">
          {g.confirmed ? (
            <section className="db-card db-task">
              <header className="db-card-head">
                <span className="db-ic"><PinIcon size={20} /></span>
                <div>
                  <h3>Your location is confirmed</h3>
                  <p>Next, finish your property page so guests know what to expect. <Link href="/property/page-score">See what&apos;s left</Link></p>
                </div>
              </header>
            </section>
          ) : (
            <section className="db-card db-task" role="alert">
              <header className="db-card-head">
                <span className="db-ic"><PinIcon size={20} /></span>
                <div>
                  <span className="pill pill-warn">Required to open</span>
                  <h3>Confirm property location</h3>
                  <p>
                    To open your property on our site, please confirm the location of your property.{" "}
                    <a href="#">Learn more about location verification</a>
                  </p>
                </div>
              </header>
              <div className="db-options">
                <div className="db-option">
                  <div className="db-option-top">
                    <span className="db-option-ic"><CameraIcon size={20} /></span>
                    <span className="pill pill-ok">Option 1</span>
                  </div>
                  <b>Video upload</b>
                  <p>Self-verify your property&apos;s location by uploading a short video.</p>
                  <Link href="/property/general-info" className="btn btn-primary btn-sm">{g.confirmed ? "Manage status" : "Confirm location"}</Link>
                </div>
                <div className="db-option">
                  <div className="db-option-top">
                    <span className="db-option-ic"><CalendarIcon size={20} /></span>
                    <span className="pill pill-warn">Faster</span>
                  </div>
                  <b>Synchronize your calendar</b>
                  <p>For faster verification process, sync your calendar across multiple channels.</p>
                  <a href="#" className="btn btn-ghost btn-sm">Synchronize calendar</a>
                </div>
              </div>
            </section>
          )}

            <section className="db-card db-arrivals">
              <header className="db-card-head">
                <span className="db-ic"><CalendarIcon size={20} /></span>
                <div className="grow">
                  <span className="eyebrow">Reservations</span>
                  <h3>Upcoming arrivals</h3>
                </div>
                <Link href="/reservations" className="db-more">View all reservations<ChevronRight size={14} /></Link>
              </header>
              {arrivals.length ? (
                <ul className="db-arr-list">
                  {arrivals.map((r) => (
                    <li key={r.id}>
                      <span className="db-avatar" aria-hidden>{initials(r.guest)}</span>
                      <div className="db-arr-who">
                        <b>{r.guest}</b>
                        <span>{roomName(state, r.room)} · {plural(r.guests, "guest")}</span>
                      </div>
                      <div className="db-arr-when">
                        <b>{r.from === TODAY ? "Today" : fmtShort(r.from)} – {fmtShort(r.to)}</b>
                        <span>{plural(nightsOf(r), "night")}</span>
                      </div>
                      <span className="db-arr-total">{inr(r.total)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="db-empty">No arrivals coming up.</p>}
            </section>
          </div>

          <aside className="db-card db-cal">
            <header className="db-card-head">
              <span className="db-ic"><CalendarIcon size={20} /></span>
              <div>
                <span className="eyebrow">{fmtMonth(THIS_MONTH)}</span>
                <h3>Update your calendar</h3>
              </div>
            </header>
            <p className="db-cal-text">Bookings you receive are instant. Avoid overbookings by updating your calendar.</p>
            <div className="db-mini-cal" role="img" aria-label={`${fmtMonth(THIS_MONTH)}: booked nights highlighted`}>
              {DAYS.map((d, i) => <span key={i} className="h">{d}</span>)}
              {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} className="e" />)}
              {monthDays.map((d) => {
                const n = bookedNights(d);
                return <span key={d} className={[n ? "b" : "", d === TODAY ? "t" : "", d < TODAY ? "p" : ""].join(" ").trim()} title={n ? plural(n, "booking") : undefined}>{+d.slice(8)}</span>;
              })}
            </div>
            <div className="db-cal-key"><span><i className="b" />Booked</span><span><i className="t" />Today</span></div>
            <Link href="/pricing/calendar" className="btn btn-primary btn-block">Update calendar<ChevronRight size={16} /></Link>
          </aside>
        </div>
      </main>
    </div>
  );
}
