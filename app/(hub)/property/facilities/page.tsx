"use client";
import { useState } from "react";
import { useDraft } from "@/components/hub/HubContext";
import { Card, Chip, Empty, Page, SaveBar, toggle } from "@/components/hub/ui";
import { SearchIcon } from "@/components/Icons";
import { FACILITIES, plural } from "@/lib/hub";

export default function FacilitiesPage() {
  const { draft, setDraft, dirty, save, reset } = useDraft("facilities");
  const [q, setQ] = useState("");
  const groups = Object.entries(FACILITIES)
    .map(([name, items]) => ({ name, items, shown: items.filter((i) => i.toLowerCase().includes(q.trim().toLowerCase())) }))
    .filter((g) => g.shown.length);

  return (
    <Page section="Property" title="Facilities & services" lead="Select everything guests can use at your property.">
      <div className="row-wrap">
        <div className="input-icon" style={{ flex: "1 1 260px", maxWidth: 420 }}><SearchIcon size={18} /><input className="input" placeholder="Search facilities" aria-label="Search facilities" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <b aria-live="polite">{plural(draft.length, "facility", "facilities")} selected</b>
      </div>
      {!groups.length && <Card><Empty title={`Nothing matches "${q}"`} text="Try a shorter word." /></Card>}
      {groups.map((g) => (
        <Card key={g.name} title={g.name} aside={<span className="muted">{g.items.filter((i) => draft.includes(i)).length} of {g.items.length}</span>}>
          <div className="row-wrap">{g.shown.map((i) => <Chip key={i} on={draft.includes(i)} onClick={() => setDraft((d) => toggle(d, i))}>{i}</Chip>)}</div>
        </Card>
      ))}
      <SaveBar dirty={dirty} onSave={save} onReset={reset} />
    </Page>
  );
}
