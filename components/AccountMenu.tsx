"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut, useAccount } from "@/lib/account";
import { BuildingIcon, SignOutIcon, UserIcon } from "./Icons";

/** The person button in every top bar: profile, properties and sign out. */
export default function AccountMenu({ look = "round", ping }: { look?: "round" | "chip"; ping?: boolean }) {
  const [open, setOpen] = useState<"left" | "right" | null>(null); // which edge the menu lines up with
  const account = useAccount();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); button.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const close = () => setOpen(null);
  return (
    <div className="account" ref={box}>
      <button
        ref={button} type="button" className={look === "round" ? "icon-round" : "chip"} aria-label="Account" aria-expanded={!!open}
        onClick={(e) => setOpen(open ? null : e.currentTarget.getBoundingClientRect().right < 240 ? "left" : "right")}
      >
        <UserIcon size={look === "round" ? 22 : 18} />{ping && <span className="ping" />}
      </button>
      {open && (
        <nav className={`account-menu ${open}`} aria-label="Account">
          {account && <p><b>{account.first} {account.last}</b><span>{account.email}</span></p>}
          <Link href="/property/profile" onClick={close}><UserIcon size={20} /> Your profile</Link>
          <Link href="/properties" onClick={close}><BuildingIcon size={20} /> My properties</Link>
          {/* UI only: there is no real session to end yet */}
          <Link href="/sign-in" className="out" onClick={() => { signOut(); close(); }}><SignOutIcon size={20} /> Sign out</Link>
        </nav>
      )}
    </div>
  );
}
