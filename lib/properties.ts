// Properties added through the "List your property" steps.
// Frontend-only: kept in this browser, not on a server. Details and a small cover photo
// live in localStorage; the full photo set is too big for that, so it lives in IndexedDB.
import type { Address, Listing } from "@/components/ListingContext";
import { localToday, TYPE_NAME } from "./listing";

const KEY = "nook-properties";

export type AddedProperty = {
  id: string; name: string; type: string; units: number; address: string; photo: string; photoCount: number;
  languages: string[]; otherSites: string[]; channelManager: boolean; addedOn: string;
  // Missing on properties added before the details page existed.
  sameAddress?: boolean; listingUrl?: string; place?: Address;
  /** Every answer from the form, apart from the photos. */
  listing?: Omit<Listing, "photos">;
};

export function loadProperties(): AddedProperty[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
function store(list: AddedProperty[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

/* ---------- Photos (IndexedDB) ---------- */
export function photoStore<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("nook", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("photos");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("photos", mode);
      const req = run(tx.objectStore("photos"));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
export async function loadPhotos(id: string): Promise<string[]> {
  try { return (await photoStore<string[] | undefined>("readonly", (s) => s.get(id))) ?? []; } catch { return []; }
}

/** Shrinks a photo so its longest side is at most `max` pixels. */
async function shrink(url: string, max: number) {
  try {
    const img = await createImageBitmap(await (await fetch(url)).blob());
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    img.close();
    return c.toDataURL("image/jpeg", 0.8);
  } catch { return ""; }
}

export function removeProperty(id: string) {
  const list = loadProperties().filter((p) => p.id !== id);
  store(list);
  photoStore("readwrite", (s) => s.delete(id)).catch(() => {});
  return list;
}

/** Saves a finished listing and returns its id, or "" if the browser would not store it. */
export async function addProperty(l: Listing) {
  const a = l.address;
  if (!a) return "";
  const { photos: _photos, ...listing } = l;
  const id = String(10000000 + Math.floor(Math.random() * 9e7));
  const p: AddedProperty = {
    id,
    name: l.name.trim() || `${TYPE_NAME[l.propertyType]} in ${a.street || a.city}`,
    type: TYPE_NAME[l.propertyType],
    units: l.count === "one" ? 1 : l.numProperties,
    sameAddress: l.sameAddress,
    address: [a.unit, a.street, [a.postcode, a.city].filter(Boolean).join(" "), a.country].filter(Boolean).join(", "),
    place: a,
    photo: l.photos[0] ? await shrink(l.photos[0].url, 640) : "",
    photoCount: l.photos.length,
    languages: l.languages,
    otherSites: l.otherSites.filter((s) => s !== "none"),
    listingUrl: l.listingUrl,
    channelManager: l.channelManager === "yes",
    addedOn: localToday(),
    listing,
  };
  const rest = loadProperties();
  // Storage full: keep the details and drop the cover photo.
  if (!store([p, ...rest]) && !store([{ ...p, photo: "" }, ...rest])) return "";

  const photos: string[] = [];
  for (const x of l.photos) photos.push(await shrink(x.url, 1400)); // one at a time, to keep memory low
  await photoStore("readwrite", (s) => s.put(photos.filter(Boolean), id)).catch(() => {});
  return id;
}
