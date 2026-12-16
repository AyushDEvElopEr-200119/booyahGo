"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Modal, Page } from "@/components/hub/ui";
import { ImageIcon } from "@/components/Icons";
import { fmtDate } from "@/lib/hub";
import { loadProperties, removeProperty, type AddedProperty } from "@/lib/properties";

export default function PropertiesPage() {
  const { state, toast } = useHub();
  const g = state.general;
  const [added, setAdded] = useState<AddedProperty[]>([]);
  const [removing, setRemoving] = useState<AddedProperty | null>(null);

  useEffect(() => setAdded(loadProperties()), []);

  return (
    <Page
      section="Manage" title="My properties" lead="Every property you have added to Nook."
      actions={<Link href="/list-property" className="btn btn-primary btn-sm">Add new property</Link>}
    >
      <div className="cards">
        {added.map((p) => (
          <article key={p.id} className="card prop-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Link href={`/properties/${p.id}`} className="pic" tabIndex={-1} aria-hidden>{p.photo ? <img src={p.photo} alt="" /> : <ImageIcon size={44} />}</Link>
            <div className="in">
              <span className="pill pill-amber"><span className="dot-status" /> Not open yet</span>
              <h2><Link href={`/properties/${p.id}`}>{p.name}</Link></h2>
              <p className="muted">{p.address}</p>
              <p className="hint">ID {p.id}, added {fmtDate(p.addedOn)}</p>
              <div className="row-wrap foot">
                <Link href={`/properties/${p.id}`} className="btn btn-primary btn-sm" aria-label={`View details of ${p.name}`}>View details</Link>
                <button className="btn btn-ghost btn-sm danger" aria-label={`Remove ${p.name}`} onClick={() => setRemoving(p)}>Remove</button>
              </div>
            </div>
          </article>
        ))}
        <article className="card prop-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="pic"><img src={state.photos[0]?.url ?? "/property.jpg"} alt="" /></div>
          <div className="in">
            <span className={`pill ${g.open ? "pill-green" : "pill-amber"}`}><span className="dot-status" /> {g.open ? "Open for bookings" : g.confirmed ? "Closed" : "Not open yet"}</span>
            <h2 style={{ textTransform: "capitalize" }}>{g.name}</h2>
            <p className="muted">{g.street}, {g.postcode} {g.city}, {g.country}</p>
            <p className="hint">ID {g.id}</p>
            <div className="row-wrap foot"><Link href="/dashboard" className="btn btn-primary btn-sm">Open dashboard</Link></div>
          </div>
        </article>
      </div>

      {removing && (
        <Modal title={`Remove ${removing.name}?`} onClose={() => setRemoving(null)} footer={
          <><button className="btn btn-ghost btn-sm" onClick={() => setRemoving(null)}>Keep it</button><button className="btn btn-primary btn-sm" onClick={() => { setAdded(removeProperty(removing.id)); setRemoving(null); toast("Property removed"); }}>Remove property</button></>
        }>
          <p>You would need to add it again to get it back.</p>
        </Modal>
      )}
    </Page>
  );
}
