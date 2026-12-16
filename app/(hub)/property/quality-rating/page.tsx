"use client";
import Link from "next/link";
import { useHub } from "@/components/hub/HubContext";
import { Card, Page } from "@/components/hub/ui";
import { FACILITIES } from "@/lib/hub";

export default function QualityRatingPage() {
  const { state } = useHub();
  const avg = (f: (r: (typeof state.rooms)[number]) => number) => (state.rooms.length ? state.rooms.reduce((a, r) => a + f(r), 0) / state.rooms.length : 0);
  const perGuest = avg((r) => r.size / r.guests);
  const amen = avg((r) => r.amenities.length);
  const total = Object.values(FACILITIES).flat().length;

  // Each area is worth up to 1 point, reached at a fixed target.
  const areas = [
    { name: "Facilities", now: `${state.facilities.length} of ${total} listed`, goal: "List 15 for full marks", score: state.facilities.length / 15, href: "/property/facilities" },
    { name: "Room size", now: `${perGuest.toFixed(1)} m² per guest on average`, goal: "12 m² per guest for full marks", score: perGuest / 12, href: "/property/rooms" },
    { name: "Room amenities", now: `${amen.toFixed(0)} per room on average`, goal: "12 per room for full marks", score: amen / 12, href: "/property/amenities" },
    { name: "Photos", now: `${state.photos.length} added`, goal: "Add 10 for full marks", score: state.photos.length / 10, href: "/property/photos" },
    { name: "Private bathrooms", now: `${state.rooms.filter((r) => r.bath === "Private").length} of ${state.rooms.length} room types`, goal: "All room types for full marks", score: avg((r) => (r.bath === "Private" ? 1 : 0)), href: "/property/rooms" },
  ].map((a) => ({ ...a, score: Math.min(1, a.score) }));
  const rating = Math.max(1, Math.round(areas.reduce((s, a) => s + a.score, 0) * 2) / 2);
  const weakest = [...areas].sort((a, b) => a.score - b.score)[0];

  return (
    <Page section="Property" title="Quality rating" lead="An estimate of how your property compares, based on the details you have added.">
      <div className="split">
        <Card title="How your rating is made up" sub="Each area counts for one point out of five.">
          {areas.map((a) => (
            <div key={a.name} className="taskrow">
              <div className="grow">
                <div className="row-wrap" style={{ justifyContent: "space-between" }}><b>{a.name}</b><span className="muted">{a.now}</span></div>
                <div className="prog" style={{ margin: "8px 0 6px" }} role="img" aria-label={`${Math.round(a.score * 100)}%`}><span style={{ width: `${a.score * 100}%` }} /></div>
                <small>{a.score >= 1 ? "Full marks" : a.goal}</small>
              </div>
              <Link href={a.href} className="btn btn-ghost btn-sm" aria-label={`Edit ${a.name.toLowerCase()}`}>Edit</Link>
            </div>
          ))}
        </Card>
        <div className="stick stack">
          <Card title="Your rating">
            <p className="bignum">{rating}<span className="muted" style={{ fontSize: 20 }}> / 5</span></p>
            <div className="rating" aria-hidden>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={rating >= n ? "on" : rating >= n - 0.5 ? "half" : ""} />)}</div>
            <p className="muted">This updates as you edit your property. It is separate from guest review scores and official star ratings.</p>
          </Card>
          {weakest.score < 1 && (
            <div className="tip">
              <h3>Best way to improve</h3>
              <p>{weakest.name} has the most room to grow. {weakest.goal}.</p>
              <Link href={weakest.href} className="btn btn-primary btn-sm">Edit {weakest.name.toLowerCase()}</Link>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
