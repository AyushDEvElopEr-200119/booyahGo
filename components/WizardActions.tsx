"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "./Icons";
import { useListing } from "./ListingContext";

export default function WizardActions({
  back, onContinue, disabled, label = "Continue", note,
}: { back?: string; onContinue: () => void; disabled?: boolean; label?: string; note?: React.ReactNode }) {
  const router = useRouter();
  const { reviewed } = useListing();
  const [pending, start] = useTransition();
  const [which, setWhich] = useState<"back" | "next" | null>(null);

  return (
    <div className="wz-actions">
      {back && (
        <button
          type="button" className="btn btn-ghost" disabled={pending}
          onClick={() => { setWhich("back"); start(() => router.push(back)); }}
        >
          {pending && which === "back" ? <span className="spin" /> : <ChevronLeft size={18} />} Back
        </button>
      )}
      {note && <span className="note">{note}</span>}
      <button
        type="button" className="btn btn-primary push" disabled={disabled || pending}
        onClick={() => { setWhich("next"); start(() => onContinue()); }}
      >
        {reviewed ? "Save and review" : label} {pending && which === "next" ? <span className="spin" /> : <ChevronRight size={18} />}
      </button>
    </div>
  );
}
