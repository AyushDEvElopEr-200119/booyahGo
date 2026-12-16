"use client";
import { usePathname } from "next/navigation";
import { createContext, Fragment, useContext, useEffect, useRef, useState } from "react";
import { listingDefaults } from "@/lib/account";
import { photoStore } from "@/lib/properties";

export type Address = {
  street: string;
  unit: string;
  country: string;
  city: string;
  postcode: string;
  lat: number;
  lon: number;
};

export type Photo = { id: string; url: string; name: string };
export type Bedroom = Record<string, number>; // bed type -> how many

export type Listing = {
  // Basic information
  propertyType: "apartment" | "home" | "hotel" | "alternative";
  count: "one" | "multiple";
  sameAddress: boolean;
  numProperties: number;
  otherSites: string[];
  listingUrl: string;
  address: Address | null;
  channelManager: "yes" | "no";
  photos: Photo[];
  // Property setup
  languages: string[];
  name: string;
  description: string;
  bedrooms: Bedroom[];
  guests: number;
  bathrooms: number;
  size: number;
  facilities: string[];
  breakfast: "no" | "included" | "extra";
  breakfastPrice: number;
  parking: "no" | "free" | "paid";
  parkingPrice: number;
  inFrom: string; inTo: string; outFrom: string; outTo: string;
  children: boolean;
  smoking: boolean;
  parties: boolean;
  pets: "no" | "request" | "yes";
  petFee: number;
  hostName: string;
  hostAbout: string;
  neighbourhood: string;
  // Pricing and calendar
  price: number;
  cancelDays: number;
  grace: boolean;
  nonRefundable: boolean;
  nonRefundableOff: number;
  weekly: boolean;
  weeklyOff: number;
  start: "now" | "date";
  startDate: string;
  monthsAhead: number;
  minStay: number;
  // Legal information
  ownerType: "individual" | "company";
  ownerName: string;
  companyName: string;
  email: string;
  phone: string;
  billingSame: boolean;
  billingAddress: string;
  taxRegistered: "" | "yes" | "no";
  taxNumber: string;
  licence: "" | "yes" | "no";
  licenceNumber: string;
  certify: boolean;
  terms: boolean;
};

const initial: Listing = {
  propertyType: "apartment", count: "one", sameAddress: true, numProperties: 2, otherSites: [], listingUrl: "", address: null, channelManager: "no", photos: [],
  languages: [], name: "", description: "", bedrooms: [{ "Double bed": 1 }], guests: 2, bathrooms: 1, size: 0,
  facilities: [], breakfast: "no", breakfastPrice: 0, parking: "no", parkingPrice: 0,
  inFrom: "14:00", inTo: "22:00", outFrom: "07:00", outTo: "11:00", children: true, smoking: false, parties: false, pets: "no", petFee: 0,
  hostName: "", hostAbout: "", neighbourhood: "",
  price: 0, cancelDays: 1, grace: true, nonRefundable: true, nonRefundableOff: 10, weekly: false, weeklyOff: 15,
  start: "now", startDate: "", monthsAhead: 12, minStay: 1,
  ownerType: "individual", ownerName: "", companyName: "", email: "", phone: "", billingSame: true, billingAddress: "",
  taxRegistered: "", taxNumber: "", licence: "", licenceNumber: "", certify: false, terms: false,
};

const DRAFT = "nook-draft";
const REVIEW = "/list-property/review";
type SavedPhoto = { id: string; name: string; blob: Blob };

type Ctx = {
  data: Listing;
  update: (patch: Partial<Listing>) => void;
  /** Where an unfinished property was left, if there was one when the form opened. */
  resume: string | null;
  /** True once the review has been reached: editing a step then returns straight to it. */
  reviewed: boolean;
  next: (path: string) => string;
  /** Forget the unfinished property and start from empty. */
  reset: () => void;
  /** Call once the property is added: clears the saved progress without emptying the page. */
  finish: () => void;
};
const ListingCtx = createContext<Ctx | null>(null);

/** Form state. Progress is kept in this browser until the property is added or restarted. */
export function ListingProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [data, setData] = useState<Listing>(initial);
  const [loaded, setLoaded] = useState(false);
  const [resume, setResume] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const photoSave = useRef(0);
  const finished = useRef(false);
  const update = (patch: Partial<Listing>) => setData((d) => ({ ...d, ...patch }));

  useEffect(() => {
    let live = true;
    (async () => {
      let draft: { data: Partial<Listing>; step: string } | null = null;
      try { draft = JSON.parse(localStorage.getItem(DRAFT) ?? "null"); } catch { /* unreadable draft: start fresh */ }
      const saved = draft ? await photoStore<SavedPhoto[] | undefined>("readonly", (s) => s.get("draft")).catch(() => undefined) : undefined;
      if (!live) return;
      if (draft?.data) {
        setData({ ...initial, ...draft.data, photos: (saved ?? []).map((p) => ({ id: p.id, name: p.name, url: URL.createObjectURL(p.blob) })) });
        setResume(draft.step);
      } else update(listingDefaults());
      setLoaded(true);
    })();
    return () => { live = false; };
  }, []);

  useEffect(() => { if (path === REVIEW) setReviewed(true); }, [path]);

  useEffect(() => {
    if (!loaded || finished.current || !path.startsWith("/list-property/")) return;
    const { photos: _photos, ...rest } = data;
    try { localStorage.setItem(DRAFT, JSON.stringify({ data: rest, step: path })); } catch { /* storage full or blocked: the form still works */ }
  }, [data, path, loaded]);

  useEffect(() => {
    if (!loaded || finished.current) return;
    const run = ++photoSave.current;
    (async () => {
      const list: SavedPhoto[] = [];
      for (const p of data.photos) list.push({ id: p.id, name: p.name, blob: await (await fetch(p.url)).blob() });
      if (run === photoSave.current) await photoStore("readwrite", (s) => s.put(list, "draft"));
    })().catch(() => {});
  }, [data.photos, loaded]);

  function clearSaved() {
    photoSave.current++;
    localStorage.removeItem(DRAFT);
    photoStore("readwrite", (s) => s.delete("draft")).catch(() => {});
  }
  const finish = () => { finished.current = true; clearSaved(); };
  function reset() {
    clearSaved();
    setData({ ...initial, ...listingDefaults() }); setResume(null); setReviewed(false);
  }
  const next = (p: string) => (reviewed ? REVIEW : p);

  return (
    <ListingCtx.Provider value={{ data, update, resume, reviewed, next, reset, finish }}>
      {/* Remount once a draft is read, so steps with their own fields start from it. */}
      <Fragment key={String(loaded)}>{children}</Fragment>
    </ListingCtx.Provider>
  );
}

export function useListing() {
  const ctx = useContext(ListingCtx);
  if (!ctx) throw new Error("useListing must be used inside ListingProvider");
  return ctx;
}
