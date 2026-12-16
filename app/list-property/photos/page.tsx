"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import WizardShell from "@/components/WizardShell";
import WizardActions from "@/components/WizardActions";
import { useListing, type Photo } from "@/components/ListingContext";
import { CameraIcon, CloseIcon, ImageIcon, ThumbIcon } from "@/components/Icons";

const MIN = 5;
const MAX_BYTES = 47 * 1024 * 1024;

export default function PhotosStep() {
  const router = useRouter();
  const { data, update, next } = useListing();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [tipOpen, setTipOpen] = useState(true);
  const [error, setError] = useState("");
  const photos = data.photos;

  function add(files: FileList | null) {
    if (!files) return;
    const ok: Photo[] = [];
    let rejected = 0;
    Array.from(files).forEach((f) => {
      if (!/^image\/(jpe?g|png)$/.test(f.type) || f.size > MAX_BYTES) { rejected++; return; }
      ok.push({ id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2, 7)}`, url: URL.createObjectURL(f), name: f.name });
    });
    setError(rejected ? `${rejected} file(s) skipped: only jpg/jpeg or png up to 47MB.` : "");
    update({ photos: [...photos, ...ok] });
  }
  const remove = (id: string) => {
    const p = photos.find((x) => x.id === id);
    if (p) URL.revokeObjectURL(p.url);
    update({ photos: photos.filter((x) => x.id !== id) });
  };
  const makeMain = (id: string) => {
    const p = photos.find((x) => x.id === id)!;
    update({ photos: [p, ...photos.filter((x) => x.id !== id)] });
  };
  const pct = Math.min(100, (photos.length / MIN) * 100);
  const empties = Math.max(0, MIN - photos.length);

  return (
    <WizardShell progress={{ current: 1, warn: [2] }}>
      <main className="wz-body">
        <div className="wz-inner wide">
          <p className="eyebrow">Photos</p>
          <h1 className="wz-title">What does your place look like?</h1>
          <p className="wz-lead"><b>Upload at least {MIN} photos of your property.</b> The more you upload, the more likely you are to get bookings. You can add more later.</p>

          <div className="photos-layout">
            <section className="panel">
              <div
                className={`dropzone ${drag ? "drag" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
              >
                <div className="big"><ImageIcon size={36} /></div>
                <h3>Drag and drop or</h3>
                <p>jpg/jpeg or png, maximum 47MB each</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => input.current?.click()}>
                  <CameraIcon /> Upload photos
                </button>
                <input ref={input} type="file" accept="image/jpeg,image/png" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
              </div>
              {error && <p className="error-text" style={{ marginTop: 10 }}>{error}</p>}

              <div className="meter">
                <div className="bar"><span className={pct >= 100 ? "full" : ""} style={{ width: `${pct}%` }} /></div>
                <b>{photos.length} / {MIN} photos</b>
              </div>

              <div className="thumbs">
                {photos.map((p, i) => (
                  <figure key={p.id} className={`thumb ${i === 0 ? "main-slot" : ""}`}>
                    {i === 0 && <span className="main-tag">Main photo</span>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.name} />
                    <button className="rm" aria-label={`Remove ${p.name}`} onClick={() => remove(p.id)}><CloseIcon size={14} /></button>
                    {i > 0 && <button className="make-main" onClick={() => makeMain(p.id)}>Make main photo</button>}
                  </figure>
                ))}
                {Array.from({ length: empties }).map((_, i) => (
                  <div key={`e${i}`} className={`thumb empty ${photos.length === 0 && i === 0 ? "main-slot" : ""}`}><ImageIcon size={28} /></div>
                ))}
              </div>
            </section>

            {tipOpen && (
              <aside className="tip">
                <button className="close" aria-label="Close tip" onClick={() => setTipOpen(false)}><CloseIcon /></button>
                <span className="ic"><ThumbIcon /></span>
                <h3>What if I don&apos;t have professional photos?</h3>
                <p>No problem! You can use a smartphone or a digital camera. Here are some tips for taking great photos of your property</p>
                <p><a href="#">Here are some tips for taking great photos of your property</a></p>
                <p>If you don&apos;t know who took a photo, it&apos;s best to avoid using it. Only use photos others have taken if you have permission.</p>
              </aside>
            )}
          </div>
          <div className="spacer-lg" />
        </div>
        <WizardActions
          back="/list-property/channel-manager"
          disabled={photos.length < MIN}
          note={photos.length < MIN ? `Add ${MIN - photos.length} more to continue` : "Looking great!"}
          onContinue={() => router.push(next("/list-property/languages"))}
        />
      </main>
    </WizardShell>
  );
}
