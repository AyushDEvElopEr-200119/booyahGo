"use client";
import { Field, Num } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep, { Counter } from "@/components/ListingStep";
import { bedCount } from "@/lib/listing";
import { BED_TYPES, plural } from "@/lib/hub";

export default function RoomsStep() {
  const { data, update } = useListing();
  const rooms = data.bedrooms;
  const beds = bedCount(data);

  return (
    <ListingStep path="rooms" lead={data.count === "multiple" ? "Describe one of your properties. You can set up the others after you finish." : "Tell us about the bedrooms, beds and how many people can stay."}>
      {rooms.map((r, i) => (
        <div key={i} className="panel">
          <div className="card-head">
            <h2 style={{ margin: 0 }}>Bedroom {i + 1}</h2>
            {rooms.length > 1 && <button type="button" className="link-btn danger" aria-label={`Remove bedroom ${i + 1}`} onClick={() => update({ bedrooms: rooms.filter((_, j) => j !== i) })}>Remove</button>}
          </div>
          {BED_TYPES.map((t) => <Counter key={t} label={t} max={10} value={r[t] ?? 0} onChange={(n) => update({ bedrooms: rooms.map((x, j) => (j === i ? { ...x, [t]: n } : x)) })} />)}
        </div>
      ))}
      <div className="row-wrap">
        <button type="button" className="btn btn-soft btn-sm" disabled={rooms.length >= 20} onClick={() => update({ bedrooms: [...rooms, { "Double bed": 1 }] })}>Add another bedroom</button>
        <span className="muted">{plural(rooms.length, "bedroom")}, {plural(beds, "bed")}</span>
      </div>
      <div className="panel">
        <h2>The whole place</h2>
        <Counter label="Guests who can stay" min={1} max={50} value={data.guests} onChange={(guests) => update({ guests })} />
        <Counter label="Bathrooms" min={1} max={20} value={data.bathrooms} onChange={(bathrooms) => update({ bathrooms })} />
        <div className="mt"><Field label="Size (optional)"><Num suffix="m²" max={5000} value={data.size} onChange={(size) => update({ size })} /></Field></div>
      </div>
    </ListingStep>
  );
}
