// Sample data and pure helpers for the partner hub (frontend-only, no backend).
// Dates are ISO strings handled in UTC so server and browser always render the same thing.

/** Fixed "today" for the sample data. Swap for the real date once there is a backend. */
export const TODAY = "2026-12-17";
export const COMMISSION = 0.15;

export type Bed = { type: string; count: number };
export type Room = { id: string; name: string; type: string; units: number; guests: number; size: number; beds: Bed[]; bath: "Private" | "Shared"; smoking: boolean; price: number; amenities: string[] };
export type RatePlan = { id: string; name: string; cancel: string; meals: string; discount: number; minStay: number; active: boolean; rooms: string[] };
export type Day = { price?: number; open?: boolean; units?: number; minStay?: number };
export type Reservation = { id: string; guest: string; country: string; guests: number; room: string; from: string; to: string; booked: string; total: number; state: "confirmed" | "cancelled" | "no-show"; note?: string };
export type Msg = { from: "guest" | "you"; text: string; at: string };
export type Thread = { id: string; reservation: string; unread: boolean; done: boolean; msgs: Msg[] };
export type HubMessage = { id: string; topic: string; subject: string; body: string; date: string; unread: boolean; archived: boolean; href: string; cta: string };
export type Question = { id: string; guest: string; text: string; date: string; answer: string; status: "open" | "published" | "declined" };
export type HubPhoto = { id: string; url: string; name: string; tag: string };
export type Charge = { id: string; name: string; type: "percent" | "stay" | "night" | "person-night"; amount: number; included: boolean };
export type GuestPricing = { on: boolean; base: number; less: number; more: number };

/* ---------- Dates & money ---------- */
const ms = (d: string) => Date.parse(d + "T00:00:00Z");
export const addDays = (d: string, n: number) => new Date(ms(d) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((ms(b) - ms(a)) / 864e5);
/** Monday = 0 … Sunday = 6 */
export const weekday = (d: string) => (new Date(ms(d)).getUTCDay() + 6) % 7;
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const fmtShort = (d: string) => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}`;
export const fmtDate = (d: string) => `${fmtShort(d)} ${d.slice(0, 4)}`;
/** m is "YYYY-MM" */
export const fmtMonth = (m: string) => `${MONTHS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
export const addMonths = (m: string, n: number) => {
  const i = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
};
export const daysInMonth = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();
/** Every date from a to b, both included. */
export const range = (a: string, b: string) => (a && b && b >= a ? Array.from({ length: diffDays(a, b) + 1 }, (_, i) => addDays(a, i)) : []);
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const uid = () => Math.random().toString(36).slice(2, 9);
export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/* ---------- Option lists ---------- */
export const ROOM_TYPES = ["Double room", "Twin room", "Family room", "Single room", "Suite", "Studio", "Apartment", "Dormitory"];
export const BED_TYPES = ["Single bed", "Double bed", "Queen bed", "King bed", "Sofa bed", "Bunk bed"];
export const CANCEL_OPTIONS = ["Free cancellation until 1 day before", "Free cancellation until 5 days before", "Free cancellation until 14 days before", "Non-refundable"];
export const MEALS = ["No meals", "Breakfast included", "Breakfast & dinner", "All meals"];
export const LANGUAGES = ["English", "Hindi", "Kannada", "Tamil", "Telugu", "Malayalam", "Marathi", "Bengali", "Arabic", "French", "German", "Spanish"];
export const FACILITIES: Record<string, string[]> = {
  "Most requested": ["Free Wi-Fi", "Parking", "Swimming pool", "Restaurant", "Room service", "24-hour front desk", "Non-smoking rooms", "Lift"],
  "Food & drink": ["Breakfast", "Bar", "Coffee shop", "Shared kitchen", "Packed lunches", "Special diet menus"],
  "Wellness & leisure": ["Garden", "Terrace", "Fitness centre", "Spa", "Games room", "Bicycle hire"],
  "Services": ["Airport shuttle", "Daily housekeeping", "Laundry", "Luggage storage", "Currency exchange", "Tour desk"],
  "Safety & access": ["CCTV in common areas", "Fire extinguishers", "Smoke alarms", "Wheelchair accessible", "First-aid kit", "Key card access"],
};
export const AMENITIES: Record<string, string[]> = {
  "Room": ["Air conditioning", "Desk", "Wardrobe", "Balcony", "City view", "Iron", "Soundproofing"],
  "Bathroom": ["Free toiletries", "Shower", "Bath", "Hairdryer", "Towels", "Bidet"],
  "Media & technology": ["Flat-screen TV", "Streaming service", "Telephone", "Safe"],
  "Food & drink": ["Electric kettle", "Minibar", "Refrigerator", "Microwave", "Dining table"],
};
export const VALUE_ADDS = [
  { id: "breakfast", name: "Breakfast", text: "A hot or continental breakfast each morning.", price: 350, unit: "per guest, per night" },
  { id: "late", name: "Late check-out", text: "Let guests keep the room until 2 pm.", price: 500, unit: "per stay" },
  { id: "early", name: "Early check-in", text: "Rooms ready from 10 am when available.", price: 500, unit: "per stay" },
  { id: "airport", name: "Airport transfer", text: "One-way pick-up from the airport.", price: 1400, unit: "per stay" },
  { id: "drink", name: "Welcome drink", text: "A drink on arrival for every guest.", price: 150, unit: "per guest" },
  { id: "parking", name: "Reserved parking", text: "A guaranteed parking spot on site.", price: 200, unit: "per night" },
  { id: "dinner", name: "Dinner", text: "A set evening meal at the property.", price: 600, unit: "per guest, per night" },
  { id: "credit", name: "Food & drink credit", text: "Credit to spend at your restaurant or bar.", price: 750, unit: "per stay" },
];

/* ---------- Sample data ---------- */
const rooms: Room[] = [
  { id: "deluxe", name: "Deluxe Double Room", type: "Double room", units: 4, guests: 2, size: 24, beds: [{ type: "King bed", count: 1 }], bath: "Private", smoking: false, price: 3200, amenities: ["Air conditioning", "Desk", "Wardrobe", "Free toiletries", "Shower", "Hairdryer", "Towels", "Flat-screen TV", "Electric kettle"] },
  { id: "twin", name: "Garden Twin Room", type: "Twin room", units: 3, guests: 3, size: 22, beds: [{ type: "Single bed", count: 2 }, { type: "Sofa bed", count: 1 }], bath: "Private", smoking: false, price: 2800, amenities: ["Air conditioning", "Wardrobe", "Shower", "Towels", "Flat-screen TV", "Electric kettle"] },
  { id: "family", name: "Family Suite", type: "Suite", units: 2, guests: 5, size: 46, beds: [{ type: "King bed", count: 1 }, { type: "Single bed", count: 3 }], bath: "Private", smoking: false, price: 5600, amenities: ["Air conditioning", "Desk", "Wardrobe", "Balcony", "Free toiletries", "Shower", "Bath", "Hairdryer", "Towels", "Flat-screen TV", "Refrigerator", "Dining table"] },
];

export function basePrice(room: Room, date: string) {
  const weekend = weekday(date) === 4 || weekday(date) === 5;
  return Math.round((room.price * (weekend ? 1.15 : 1)) / 50) * 50;
}

const GUESTS: [string, string][] = [
  ["Ananya Rao", "India"], ["Oliver Bennett", "United Kingdom"], ["Fatima Al Suwaidi", "United Arab Emirates"], ["Karthik Iyer", "India"],
  ["Sophie Laurent", "France"], ["Rahul Mehta", "India"], ["Emma Fischer", "Germany"], ["Priya Nair", "India"], ["Daniel Kim", "Singapore"],
  ["Meera Joshi", "India"], ["Lucas Moreau", "France"], ["Aisha Khan", "India"], ["Thomas Wright", "United Kingdom"], ["Neha Kapoor", "India"],
];
const NOTES = ["Arriving late, around 11 pm.", "Would like a quiet room please.", "Travelling with a toddler, a cot would help.", ""];

const reservations: Reservation[] = Array.from({ length: 42 }, (_, i) => {
  const room = rooms[i % 3];
  const [guest, country] = GUESTS[(i * 5) % GUESTS.length];
  const from = addDays("2026-07-03", i * 5 + (i % 4));
  const nights = 1 + ((i * 7) % 5);
  return {
    id: String(4082610000 + i * 73151), guest, country, guests: 1 + (i % room.guests), room: room.id, from, to: addDays(from, nights),
    booked: [addDays(from, -(6 + ((i * 11) % 40))), addDays(TODAY, -(i % 9))].sort()[0],
    total: Array.from({ length: nights }, (_, n) => basePrice(room, addDays(from, n))).reduce((a, b) => a + b, 0),
    state: i % 11 === 4 ? "cancelled" : i === 20 ? "no-show" : "confirmed", note: NOTES[i % 4],
  };
});

const upcoming = reservations.filter((r) => r.to >= TODAY && r.state === "confirmed");
const threads: Thread[] = [
  { id: "t1", reservation: upcoming[0].id, unread: true, done: false, msgs: [{ from: "guest", text: "Hello! Is there somewhere to park near the property?", at: "16 Dec, 18:42" }] },
  { id: "t2", reservation: upcoming[1].id, unread: true, done: false, msgs: [{ from: "guest", text: "Hi, our flight lands at 22:30. Can we still check in?", at: "16 Dec, 11:05" }] },
  { id: "t3", reservation: upcoming[2].id, unread: false, done: true, msgs: [
    { from: "guest", text: "Could we have an extra pillow in the room?", at: "14 Dec, 09:20" }, { from: "you", text: "Of course, we'll have it ready when you arrive.", at: "14 Dec, 09:48" }, { from: "guest", text: "Perfect, thank you!", at: "14 Dec, 09:51" }] },
  { id: "t4", reservation: upcoming[3].id, unread: false, done: false, msgs: [{ from: "guest", text: "Do you offer breakfast, and how much is it?", at: "13 Dec, 15:33" }] },
];

export const initialState = {
  rooms,
  plans: [
    { id: "flex", name: "Flexible rate", cancel: CANCEL_OPTIONS[0], meals: MEALS[0], discount: 0, minStay: 1, active: true, rooms: ["deluxe", "twin", "family"] },
    { id: "nonref", name: "Non-refundable", cancel: CANCEL_OPTIONS[3], meals: MEALS[0], discount: 10, minStay: 1, active: true, rooms: ["deluxe", "twin", "family"] },
    { id: "weekly", name: "Weekly rate", cancel: CANCEL_OPTIONS[1], meals: MEALS[1], discount: 15, minStay: 7, active: false, rooms: ["family"] },
  ] as RatePlan[],
  days: {} as Record<string, Day>,
  valueAdds: { breakfast: { on: true, free: false, price: 350 } } as Record<string, { on: boolean; free: boolean; price: number }>,
  guestPricing: { deluxe: { on: true, base: 2, less: 300, more: 0 }, twin: { on: false, base: 2, less: 200, more: 500 }, family: { on: false, base: 4, less: 400, more: 700 } } as Record<string, GuestPricing>,
  childRates: { on: false, freeUnder: 6, amount: 500 },
  mobile: { on: false, discount: 10, plans: ["flex"], blackout: [] as string[] },
  reservations,
  threads,
  hubMessages: [
    { id: "h1", topic: "Action needed", subject: "Confirm your property location to open", body: "Your property is nearly ready. Check that the pin on the map is in the right place so guests can find you, then open for bookings.", date: "2026-12-16", unread: true, archived: false, href: "/property/general-info", cta: "Confirm location" },
    { id: "h2", topic: "Tips", subject: "Add more photos to your property page", body: "Guests like to see where they will stay. Add at least five photos, including the bedrooms, bathroom and outside of the property.", date: "2026-12-15", unread: true, archived: false, href: "/property/photos", cta: "Add photos" },
    { id: "h3", topic: "Finance", subject: "Your November invoice is ready", body: "The invoice for November 2026 is available in Finance. You can view it or download it from there.", date: "2026-12-03", unread: false, archived: false, href: "/finance/invoices", cta: "View invoices" },
    { id: "h4", topic: "Product news", subject: "Set a price for each number of guests", body: "You can now charge less when fewer guests stay in a room. Turn it on room by room in Pricing per guest.", date: "2026-11-24", unread: false, archived: false, href: "/pricing/per-guest", cta: "Set up pricing" },
    { id: "h5", topic: "Tips", subject: "Copy your calendar into next year", body: "Opening dates further ahead lets guests plan early. Copy this year's prices and availability in one go.", date: "2026-11-10", unread: false, archived: false, href: "/pricing/copy-year", cta: "Copy calendar" },
  ] as HubMessage[],
  questions: [
    { id: "q1", guest: "Rahul M.", text: "Is there a lift in the building?", date: "2026-12-15", answer: "", status: "open" },
    { id: "q2", guest: "Emma F.", text: "How far is the nearest metro station?", date: "2026-12-12", answer: "", status: "open" },
    { id: "q3", guest: "Neha K.", text: "Can I leave my luggage after check-out?", date: "2026-12-04", answer: "Yes, you can leave your bags at the front desk until 8 pm.", status: "published" },
  ] as Question[],
  photos: [{ id: "p1", url: "/property.jpg", name: "Property exterior", tag: "Property" }] as HubPhoto[],
  tax: { registered: "" as "" | "yes" | "no", number: "", legalName: "" },
  charges: [
    { id: "c1", name: "GST", type: "percent", amount: 12, included: false },
    { id: "c2", name: "Cleaning fee", type: "stay", amount: 400, included: true },
  ] as Charge[],
  general: { name: "ayuadi", id: "17823330", type: "Hotel", phone: "", email: "", street: "Bellandur", city: "Bengaluru", postcode: "560103", country: "India", lat: 12.9259, lon: 77.6762, confirmed: false, open: false },
  closures: [] as { id: string; from: string; to: string; reason: string }[],
  policies: { inFrom: "14:00", inTo: "22:00", outFrom: "07:00", outTo: "11:00", children: true, minAge: 18, cot: false, pets: "no" as "no" | "request" | "yes", petFee: 0, smoking: false, parties: false, quiet: true, quietFrom: "22:00", quietTo: "07:00" },
  resPolicies: { cancelDays: 1, cancelFee: "first" as "first" | "half" | "full", grace: true, prepay: "none" as "none" | "deposit" | "full", deposit: 20, damage: false, damageAmount: 2000, pay: ["Cash", "UPI"], needPhone: true, needAddress: false },
  facilities: ["Free Wi-Fi", "Parking", "24-hour front desk", "Daily housekeeping", "Garden"],
  profile: { name: "", role: "Owner", about: "", neighbourhood: "", languages: ["English"], photo: "", show: true },
  finance: { method: "bank" as "bank" | "upi", holder: "", bank: "", account: "", ifsc: "", upi: "", payout: "monthly" as "monthly" | "weekly", invoiceEmail: "", company: "", address: "", paper: false, alerts: true },
  disputes: {} as Record<string, string>,
};
export type HubState = typeof initialState;

/* ---------- Calendar logic ---------- */
export const dayKey = (room: string, date: string) => `${room}|${date}`;
export const bookedOn = (s: HubState, room: string, date: string) =>
  s.reservations.filter((r) => r.room === room && r.state === "confirmed" && r.from <= date && r.to > date).length;

export function dayInfo(s: HubState, room: Room, date: string) {
  const d = s.days[dayKey(room.id, date)] ?? {};
  const booked = bookedOn(s, room.id, date);
  const units = d.units ?? room.units;
  const open = d.open ?? true;
  return { price: d.price ?? basePrice(room, date), open, units, booked, left: open ? Math.max(0, units - booked) : 0, minStay: d.minStay ?? 1 };
}
export function patchDays(days: HubState["days"], keys: string[], patch: Day) {
  const next = { ...days };
  keys.forEach((k) => { next[k] = { ...next[k], ...patch }; });
  return next;
}

/* ---------- Derived values ---------- */
export const roomName = (s: HubState, id: string) => s.rooms.find((r) => r.id === id)?.name ?? "Deleted room";
export const nightsOf = (r: Reservation) => diffDays(r.from, r.to);
export const stageOf = (r: Reservation) =>
  r.state === "cancelled" ? "Cancelled" : r.state === "no-show" ? "No-show" : r.to <= TODAY ? "Checked out" : r.from <= TODAY ? "Staying now" : "Upcoming";
/** Confirmed stays that have ended, grouped by check-out month ("YYYY-MM"). */
export const stayedIn = (s: HubState, month: string) => s.reservations.filter((r) => r.state === "confirmed" && r.to <= TODAY && r.to.startsWith(month));
export const sum = (list: Reservation[]) => list.reduce((a, r) => a + r.total, 0);
export const THIS_MONTH = TODAY.slice(0, 7);
/** The last n months, oldest first, ending with the current one. */
export const lastMonths = (n: number) => Array.from({ length: n }, (_, i) => addMonths(THIS_MONTH, i - n + 1));

export function scoreTasks(s: HubState) {
  return [
    { label: "Add at least 5 photos", text: "Photos are the first thing guests look at.", href: "/property/photos", done: s.photos.length >= 5, pts: 20 },
    { label: "List at least 8 facilities", text: "Guests filter their search by facilities.", href: "/property/facilities", done: s.facilities.length >= 8, pts: 15 },
    { label: "Add 6 or more amenities to every room", text: "Show what is inside each room.", href: "/property/amenities", done: s.rooms.length > 0 && s.rooms.every((r) => r.amenities.length >= 6), pts: 15 },
    { label: "Describe every room", text: "Size and beds help guests choose the right room.", href: "/property/rooms", done: s.rooms.length > 0 && s.rooms.every((r) => r.size > 0 && r.beds.length > 0), pts: 15 },
    { label: "Complete your tax details", text: "We need these to invoice you correctly.", href: "/property/taxes", done: s.tax.registered === "no" || (s.tax.registered === "yes" && !!s.tax.number), pts: 10 },
    { label: "Write your host profile", text: "Add your name and a short introduction.", href: "/property/profile", done: !!s.profile.name && s.profile.about.length >= 40, pts: 10 },
    { label: "Offer more than one way to pay", text: "Guests like a choice at check-in.", href: "/property/reservation-policies", done: s.resPolicies.pay.length >= 2, pts: 5 },
    { label: "Add a second language you speak", text: "Guests feel at home in their own language.", href: "/property/profile", done: s.profile.languages.length >= 2, pts: 10 },
  ];
}
