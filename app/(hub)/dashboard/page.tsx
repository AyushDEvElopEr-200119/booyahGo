"use client";
import Link from "next/link";
import { useHub } from "@/components/hub/HubContext";
import { useAccount } from "@/lib/account";
import AccountMenu from "@/components/AccountMenu";
import CountryPicker from "@/components/CountryPicker";
import { CalendarIcon, PinIcon, SearchIcon } from "@/components/Icons";

// Decorative mini calendar (December)
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const BOOKED = new Set([9, 10, 11, 18, 19, 26]);

export default function Dashboard() {
  const account = useAccount();
  const g = useHub().state.general;
  const photo = useHub().state.photos[0]?.url ?? "/property.jpg";
  const property = { name: g.name, id: g.id, address: `${g.street}, ${g.postcode} ${g.city}, ${g.country}`, photo };

  return (
    <div className="main">
      <header className="topbar">
        <div className="hello">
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
        <article className="card hero">
          <div className="hero-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={property.photo} alt={`${property.name} main photo`} />
          </div>
          <div className="hero-body">
            <div className="hero-meta">
              <span className={`pill ${g.open ? "pill-green" : "pill-amber"}`}><span className="dot-status" /> {g.open ? "Open for bookings" : g.confirmed ? "Closed" : "Not open yet"}</span>
              <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>ID {property.id}</span>
            </div>
            <h2>{property.name}</h2>
            <div className="addr"><PinIcon />{property.address}</div>
            <div className="row">
              <Link href="/property/general-info" className="btn btn-primary btn-sm">{g.confirmed ? "Manage status" : "Confirm location"}</Link>
              <Link href="/property/descriptions" className="btn btn-ghost btn-sm">View property page</Link>
            </div>
          </div>
        </article>

        <div className="grid-dash">
          {g.confirmed ? (
            <section className="card task">
              <div className="task-head" style={{ margin: 0 }}>
                <span className="ic"><PinIcon size={22} /></span>
                <div>
                  <h3>Your location is confirmed</h3>
                  <p>Next, finish your property page so guests know what to expect. <Link href="/property/page-score">See what&apos;s left</Link></p>
                </div>
              </div>
            </section>
          ) : (
          <section className="card task" role="alert">
            <div className="task-head">
              <span className="ic"><PinIcon size={22} /></span>
              <div>
                <span className="pill pill-amber">Required to open</span>
                <h3>Confirm property location</h3>
                <p>
                  To open your property on our site, please confirm the location of your property.{" "}
                  <a href="#">Learn more about location verification</a>
                </p>
              </div>
            </div>
            <div className="task-steps">
              <div className="task-step">
                <span className="pill pill-green tag">Option 1</span>
                <b>Video upload</b>
                <p>Self-verify your property&apos;s location by uploading a short video.</p>
                <Link href="/property/general-info" className="btn btn-primary btn-sm">{g.confirmed ? "Manage status" : "Confirm location"}</Link>
              </div>
              <div className="task-step">
                <span className="pill pill-amber tag">Faster</span>
                <b>Synchronize your calendar</b>
                <p>For faster verification process, sync your calendar across multiple channels.</p>
                <a href="#" className="btn btn-ghost btn-sm">Synchronize calendar</a>
              </div>
            </div>
          </section>
          )}

          <aside className="card cal">
            <span className="pill" style={{ background: "rgba(255,255,255,.1)", color: "#f7f3ea" }}><CalendarIcon size={14} /> Calendar</span>
            <h3>Update your calendar</h3>
            <p>Bookings you receive are instant. Avoid overbookings by updating your calendar.</p>
            <div className="mini-cal" aria-hidden>
              {DAYS.map((d, i) => <span key={i} className="h">{d}</span>)}
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                <span key={d} className={BOOKED.has(d) ? "b" : ""}>{d}</span>
              ))}
            </div>
            <Link href="/pricing/calendar" className="btn btn-amber btn-block">Update calendar</Link>
          </aside>
        </div>
      </main>
    </div>
  );
}
