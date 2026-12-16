"use client";
import { useRef, useState } from "react";
import { useHub } from "@/components/hub/HubContext";
import { Card, Empty, Page, Select } from "@/components/hub/ui";
import { CameraIcon, CloseIcon, ImageIcon } from "@/components/Icons";
import { plural, roomName, uid, type HubPhoto } from "@/lib/hub";

const MIN = 5;
const MAX_BYTES = 47 * 1024 * 1024;

export default function PhotosPage() {
  const { state, set, toast } = useHub();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState("all");
  const tags = [{ value: "Property", label: "Property" }, ...state.rooms.map((r) => ({ value: r.id, label: r.name }))];
  const tagName = (t: string) => (t === "Property" ? t : roomName(state, t));
  const photos = state.photos.filter((p) => show === "all" || p.tag === show);

  function add(files: FileList | null) {
    if (!files?.length) return;
    const ok = Array.from(files).filter((f) => /^image\/(jpe?g|png)$/.test(f.type) && f.size <= MAX_BYTES);
    const skipped = files.length - ok.length;
    setError(skipped ? `${plural(skipped, "file")} skipped. Use jpg or png files up to 47MB.` : "");
    if (!ok.length) return;
    const tag = show === "all" ? "Property" : show;
    const added: HubPhoto[] = ok.map((f) => ({ id: uid(), url: URL.createObjectURL(f), name: f.name, tag }));
    set("photos", (l) => [...l, ...added], `${plural(ok.length, "photo")} added`);
  }
  function remove(p: HubPhoto) {
    set("photos", (l) => l.filter((x) => x.id !== p.id), "Photo removed");
    if (p.url.startsWith("blob:")) URL.revokeObjectURL(p.url);
  }

  return (
    <Page
      section="Property" title="Photos" lead="The main photo is the first thing guests see. Show every room, the bathroom and the outside."
      actions={<button className="btn btn-primary btn-sm" onClick={() => input.current?.click()}><CameraIcon /> Upload photos</button>}
    >
      <input ref={input} type="file" accept="image/jpeg,image/png" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      <Card
        title={plural(state.photos.length, "photo")} sub={state.photos.length < MIN ? `Add ${MIN - state.photos.length} more to reach the recommended ${MIN}.` : "You have enough photos to show your place well."}
        aside={<Select small label="Show photos of" value={show} onChange={setShow} options={[{ value: "all", label: "All photos" }, ...tags]} />}
      >
        <div
          className={`dropzone ${drag ? "drag" : ""}`} style={{ padding: "24px 20px" }}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        >
          <h3>Drop photos here</h3>
          <p style={{ margin: 0 }}>jpg or png, up to 47MB each</p>
        </div>
        {error && <p className="error-text" role="alert" style={{ marginTop: 10 }}>{error}</p>}
        {!photos.length ? <Empty title="No photos here yet" text={show === "all" ? undefined : `Upload photos of ${tagName(show)}.`} /> : (
          <div className="thumbs">
            {photos.map((p) => {
              const main = state.photos[0].id === p.id;
              return (
                <figure key={p.id} className={`thumb ${main ? "main-slot" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.name} />
                  {main ? <span className="main-tag">Main photo</span> : <button className="mk" onClick={() => { set("photos", (l) => [p, ...l.filter((x) => x.id !== p.id)]); toast("Main photo changed"); }}>Make main</button>}
                  <button className="rm" aria-label={`Remove ${p.name}`} onClick={() => remove(p)}><CloseIcon size={14} /></button>
                  <select value={p.tag} aria-label={`What ${p.name} shows`} onChange={(e) => set("photos", (l) => l.map((x) => (x.id === p.id ? { ...x, tag: e.target.value } : x)))}>
                    {tags.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </figure>
              );
            })}
            {show === "all" && Array.from({ length: Math.max(0, MIN - state.photos.length) }, (_, i) => <div key={i} className="thumb empty"><ImageIcon size={28} /></div>)}
          </div>
        )}
      </Card>
    </Page>
  );
}
