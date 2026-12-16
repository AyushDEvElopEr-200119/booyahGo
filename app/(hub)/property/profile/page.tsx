"use client";
import { useRef } from "react";
import { useDraft, useHub } from "@/components/hub/HubContext";
import { Card, Chip, Field, Page, SaveBar, Select, Switch, toggle } from "@/components/hub/ui";
import { UserIcon } from "@/components/Icons";
import { LANGUAGES } from "@/lib/hub";

const MAX = 600;

export default function ProfilePage() {
  const { state, toast } = useHub();
  const { draft: p, patch, dirty, save, reset } = useDraft("profile");
  const input = useRef<HTMLInputElement>(null);

  function pick(f?: File) {
    if (!f) return;
    if (!/^image\/(jpe?g|png)$/.test(f.type)) { toast("Choose a jpg or png photo"); return; }
    patch({ photo: URL.createObjectURL(f) });
  }
  const avatar = (
    // eslint-disable-next-line @next/next/no-img-element
    <span className="avatar lg">{p.photo ? <img src={p.photo} alt="" /> : p.name ? p.name[0].toUpperCase() : <UserIcon size={40} />}</span>
  );

  return (
    <Page section="Property" title="Your profile" lead="Let guests know who is welcoming them.">
      <div className="split">
        <div className="stack">
          <Card title="About you">
            <div className="row-wrap" style={{ marginBottom: 20, gap: 18 }}>
              {avatar}
              <button className="btn btn-ghost btn-sm" onClick={() => input.current?.click()}>{p.photo ? "Change photo" : "Add photo"}</button>
              {p.photo && <button className="link-btn danger" onClick={() => patch({ photo: "" })}>Remove</button>}
              <input ref={input} type="file" accept="image/jpeg,image/png" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            <div className="grid-2">
              <Field label="Name guests will see"><input className="input" maxLength={60} value={p.name} onChange={(e) => patch({ name: e.target.value })} /></Field>
              <Field label="Your role"><Select value={p.role} onChange={(role) => patch({ role })} options={["Owner", "Manager", "Host", "Front desk"]} /></Field>
            </div>
            <div className="mt">
              <Field label="Introduce yourself" hint={`${p.about.length} of ${MAX} characters. Write at least 40.`}><textarea className="input" maxLength={MAX} value={p.about} placeholder="What do you enjoy about hosting? How can you help your guests?" onChange={(e) => patch({ about: e.target.value })} /></Field>
              <Field label="About the neighbourhood" hint="Places to eat, things to see, how to get around"><textarea className="input" maxLength={MAX} value={p.neighbourhood} onChange={(e) => patch({ neighbourhood: e.target.value })} /></Field>
            </div>
          </Card>
          <Card title="Languages you speak">
            <div className="row-wrap">{LANGUAGES.map((l) => <Chip key={l} on={p.languages.includes(l)} onClick={() => patch({ languages: toggle(p.languages, l) })}>{l}</Chip>)}</div>
          </Card>
          <Card><Switch label="Show my profile on the property page" on={p.show} onChange={(show) => patch({ show })} /></Card>
        </div>
        <div className="stick">
          <Card title="Preview">
            {!p.show ? <p className="muted">Your profile is hidden from guests.</p> : (
              <>
                <div className="row-wrap" style={{ gap: 16, marginBottom: 14 }}>{avatar}<div><b style={{ fontSize: 17 }}>{p.name || "Your name"}</b><p className="muted">{p.role} of <span style={{ textTransform: "capitalize" }}>{state.general.name}</span></p></div></div>
                <div className="prose">
                  <p className={p.about ? "" : "muted"}>{p.about || "Your introduction appears here."}</p>
                  {p.neighbourhood && <p><b>The neighbourhood</b><br />{p.neighbourhood}</p>}
                  {p.languages.length > 0 && <p className="muted">Speaks {p.languages.join(", ")}</p>}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={!p.name.trim() ? "Add your name to save your profile" : undefined} />
    </Page>
  );
}
