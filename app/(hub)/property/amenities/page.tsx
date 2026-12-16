"use client";
import { Fragment } from "react";
import { useDraft } from "@/components/hub/HubContext";
import { Card, Empty, Page, SaveBar, Table, toggle } from "@/components/hub/ui";
import { AMENITIES } from "@/lib/hub";

export default function AmenitiesPage() {
  const { draft: rooms, setDraft, dirty, save, reset } = useDraft("rooms");
  const flip = (id: string, a: string) => setDraft((l) => l.map((r) => (r.id === id ? { ...r, amenities: toggle(r.amenities, a) } : r)));
  const all = (a: string) => rooms.every((r) => r.amenities.includes(a));
  const setAll = (a: string, on: boolean) => setDraft((l) => l.map((r) => ({ ...r, amenities: on ? [...new Set([...r.amenities, a])] : r.amenities.filter((x) => x !== a) })));

  return (
    <Page section="Property" title="Room amenities" lead="Tick what guests will find in each room.">
      <Card>
        {!rooms.length ? <Empty title="No rooms yet" text="Add a room in Room details first." /> : (
          <div className="amen">
            <Table>
              <thead><tr><th>Amenity</th><th>All rooms</th>{rooms.map((r) => <th key={r.id}>{r.name}<br /><span style={{ fontWeight: 600 }}>{r.amenities.length} added</span></th>)}</tr></thead>
              <tbody>
                {Object.entries(AMENITIES).map(([group, items]) => (
                  <Fragment key={group}>
                    <tr className="grp"><td colSpan={rooms.length + 2}>{group}</td></tr>
                    {items.map((a) => (
                      <tr key={a}>
                        <td>{a}</td>
                        <td><input type="checkbox" aria-label={`${a} in all rooms`} checked={all(a)} onChange={(e) => setAll(a, e.target.checked)} /></td>
                        {rooms.map((r) => <td key={r.id}><input type="checkbox" aria-label={`${a} in ${r.name}`} checked={r.amenities.includes(a)} onChange={() => flip(r.id, a)} /></td>)}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} />
    </Page>
  );
}
