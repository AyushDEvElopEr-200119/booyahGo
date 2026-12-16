"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { scoreTasks } from "@/lib/hub";
import { FOOTER, NAV } from "@/lib/nav";
import { useHub } from "./hub/HubContext";
import Logo from "./Logo";
import {
  BuildingIcon, CalendarIcon, ChevronDown, EyeIcon, FinanceIcon, HomeIcon, ListIcon, MailIcon, PencilIcon, UpDownIcon,
} from "./Icons";

const ICONS = {
  home: <HomeIcon size={22} />, building: <BuildingIcon size={22} />, calendar: <CalendarIcon size={22} />, list: <ListIcon size={22} />,
  pencil: <PencilIcon size={22} />, mail: <MailIcon size={22} />, finance: <FinanceIcon size={22} />,
};

export default function AppSidebar() {
  const path = usePathname();
  const { state } = useHub();
  const current = NAV.find((s) => s.menu?.some((m) => m.href === path))?.label ?? null;
  const [open, setOpen] = useState<string | null>(current);
  const [menuOpen, setMenuOpen] = useState(false); // small screens only

  // Moving to another page opens its section and closes the small-screen menu.
  useEffect(() => { setOpen(current); setMenuOpen(false); }, [path, current]);

  // Badges count what still needs attention.
  const badges: Record<string, number> = {
    Property: scoreTasks(state).filter((t) => !t.done).length,
    Inbox: state.threads.filter((t) => t.unread).length + state.hubMessages.filter((m) => m.unread && !m.archived).length,
  };

  return (
    <aside className={`side ${menuOpen ? "menu-open" : ""}`}>
      <Link href="/dashboard" className="brand" aria-label={`${BRAND} home`}><Logo tone="light" height={62} /></Link>
      <button className="btn btn-light btn-sm side-toggle" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "Close menu" : "Menu"}</button>

      <div className="prop-switch">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={state.photos[0]?.url ?? "/property.jpg"} alt="" />
        <div className="meta">
          <b>{state.general.name}</b>
          <small>ID {state.general.id}</small>
        </div>
        <Link href="/property/descriptions" className="eye" aria-label="View property page"><EyeIcon size={16} /></Link>
        <Link href="/properties" className="eye" aria-label="See all my properties"><UpDownIcon size={16} /></Link>
      </div>

      <p className="side-label">Manage</p>
      <nav className="side-nav" aria-label="Manage">
        {NAV.map((item) => {
          const inner = (
            <>
              {ICONS[item.icon]}
              <span className="grow">{item.label}</span>
              {item.isNew && <span className="side-new">New</span>}
              {badges[item.label] ? <span className="side-count">{badges[item.label]}</span> : null}
              {item.menu && <ChevronDown className="chev" />}
            </>
          );
          return (
            <div key={item.label}>
              {item.menu ? (
                <button className={`side-item ${current === item.label ? "within" : ""}`} aria-expanded={open === item.label} onClick={() => setOpen(open === item.label ? null : item.label)}>
                  {inner}
                </button>
              ) : (
                <Link href={item.href!} className={`side-item ${path === item.href || path.startsWith(`${item.href}/`) ? "active" : ""}`} aria-current={path === item.href ? "page" : undefined}>{inner}</Link>
              )}
              {item.menu && open === item.label && (
                <div className="side-sub">
                  {item.menu.map((m) => (
                    <Link key={m.href} href={m.href} className={path === m.href ? "active" : ""} aria-current={path === m.href ? "page" : undefined}>{m.label}</Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="side-foot">
        <Link href="/list-property" className="btn btn-amber btn-sm">+ Add new property</Link>
        <a href="#" className="btn btn-light btn-sm">Share your feedback</a>
        <nav aria-label="About and help">
          {FOOTER.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>)}
        </nav>
      </div>
    </aside>
  );
}
