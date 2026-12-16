"use client";
import { useDraft } from "@/components/hub/HubContext";
import { Card, Num, Page, SaveBar, Segmented, Switch } from "@/components/hub/ui";
import { plural, VALUE_ADDS } from "@/lib/hub";

export default function ValueAddsPage() {
  const { draft, patch, dirty, save, reset } = useDraft("valueAdds");
  const get = (id: string, price: number) => draft[id] ?? { on: false, free: false, price };
  const on = VALUE_ADDS.filter((v) => draft[v.id]?.on);
  const free = on.filter((v) => draft[v.id].free);
  const unpriced = on.some((v) => !draft[v.id].free && !draft[v.id].price);

  return (
    <Page section="Calendar & pricing" title="Value adds" lead="Offer extras guests can add when they book, or include them for free to stand out.">
      <p className="muted"><b style={{ color: "var(--ink)" }}>{plural(on.length, "extra")} on offer</b>{free.length > 0 && `, ${free.length} included for free`}</p>
      <div className="cards">
        {VALUE_ADDS.map((v) => {
          const x = get(v.id, v.price);
          return (
            <Card key={v.id} title={v.name} sub={v.text} aside={<Switch hideLabel label={`Offer ${v.name}`} on={x.on} onChange={(o) => patch({ [v.id]: { ...x, on: o } })} />}>
              {x.on ? (
                <>
                  <Segmented label={`${v.name} price type`} value={x.free ? "free" : "paid"} onChange={(f) => patch({ [v.id]: { ...x, free: f === "free" } })} options={[{ value: "paid", label: "Guest pays" }, { value: "free", label: "Free" }]} />
                  {!x.free && (
                    <div className="row-wrap mt">
                      <span style={{ width: 120 }}><Num prefix="₹" label={`${v.name} price`} value={x.price} onChange={(price) => patch({ [v.id]: { ...x, price } })} /></span>
                      <span className="hint">{v.unit}</span>
                    </div>
                  )}
                </>
              ) : <p className="hint">Not offered</p>}
            </Card>
          );
        })}
      </div>
      <SaveBar dirty={dirty} onSave={save} onReset={reset} problem={unpriced ? "Set a price, or mark the extra as free" : undefined} />
    </Page>
  );
}
