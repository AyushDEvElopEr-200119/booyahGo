// The "List your property" form in one place: step order, what each step needs, and the summary of all answers.
import type { Listing } from "@/components/ListingContext";
import { fmtDate, inr, plural } from "./hub";

const BASE = "/list-property";
export const TYPE_NAME = { apartment: "Apartment", home: "Home", hotel: "Hotel or B&B", alternative: "Alternative place" } as const;
export const MIN_PHOTOS = 5;
export const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const bedCount = (l: Pick<Listing, "bedrooms">) => l.bedrooms.reduce((a, b) => a + Object.values(b).reduce((x, y) => x + y, 0), 0);
const digits = (s: string) => s.replace(/\D/g, "").length;

type StepInfo = { path: string; section: number; title: string; /** What still has to be filled in, or "" */ problem: (l: Listing) => string };
const step = (slug: string, section: number, title: string, problem: StepInfo["problem"] = () => ""): StepInfo => ({ path: `${BASE}/${slug}`, section, title, problem });

export const STEPS: StepInfo[] = [
  step("channels", 0, "Other websites", (l) => (l.otherSites.length ? "" : "Say where else your property is listed")),
  step("location", 0, "Location", (l) => (l.address ? "" : "Add your address")),
  step("channel-manager", 0, "Channel manager"),
  step("photos", 1, "Photos", (l) => (l.photos.length >= MIN_PHOTOS ? "" : `Add at least ${MIN_PHOTOS} photos`)),
  step("languages", 2, "Languages", (l) => (l.languages.length ? "" : "Choose at least one language")),
  step("details", 2, "What is your place called?", (l) => (!l.name.trim() ? "Add a name" : l.description.trim().length < 30 ? "Write a description of at least 30 characters" : "")),
  step("rooms", 2, "Where will guests sleep?", (l) => (l.bedrooms.some((b) => !Object.values(b).some(Boolean)) ? "Add a bed to every bedroom" : "")),
  step("facilities", 2, "What can guests use at your place?", (l) => (l.facilities.length ? "" : "Choose at least one facility")),
  step("services", 2, "Do you offer breakfast or parking?", (l) => (l.breakfast === "extra" && !l.breakfastPrice ? "Add a price for breakfast" : l.parking === "paid" && !l.parkingPrice ? "Add a price for parking" : "")),
  step("house-rules", 2, "What are your house rules?", (l) => (l.inTo <= l.inFrom ? "Check-in must end after it starts" : l.outTo <= l.outFrom ? "Check-out must end after it starts" : l.outTo > l.inFrom ? "Check-out should end before check-in starts" : "")),
  step("host", 2, "Tell guests about yourself", (l) => (l.hostName.trim() ? "" : "Add your name")),
  step("price", 3, "How much do you charge per night?", (l) => (l.price >= 100 ? "" : "Set a price of at least ₹100")),
  step("rate-plans", 3, "How flexible are your bookings?"),
  step("availability", 3, "When can guests start staying?", (l) => (l.start === "date" && (!l.startDate || l.startDate < localToday()) ? "Choose a date from today onwards" : "")),
  step("owner", 4, "Who owns the property?", (l) =>
    !l.ownerName.trim() ? "Add the owner's full name" : l.ownerType === "company" && !l.companyName.trim() ? "Add the company name"
      : !/^\S+@\S+\.\S+$/.test(l.email) ? "Add a valid email address" : digits(l.phone) < 7 ? "Add a valid phone number" : !l.billingSame && !l.billingAddress.trim() ? "Add the billing address" : ""),
  step("agreement", 4, "Tax, licence and agreement", (l) =>
    !l.taxRegistered ? "Say whether you are registered for tax" : l.taxRegistered === "yes" && !/^[0-9A-Z]{8,15}$/i.test(l.taxNumber.trim()) ? "Enter a tax number of 8 to 15 letters and numbers"
      : !l.licence ? "Say whether you have a licence" : l.licence === "yes" && !l.licenceNumber.trim() ? "Add your licence number" : !l.certify || !l.terms ? "Tick both boxes to continue" : ""),
  step("review", 5, "Check everything and finish"),
];

/** The shell's progress, plus the pages before and after a step. */
export function stepInfo(path: string) {
  const i = STEPS.findIndex((s) => s.path === path);
  const s = STEPS[i];
  const same = STEPS.filter((x) => x.section === s.section);
  return { ...s, progress: { current: s.section, subSteps: same.length, subIndex: same.indexOf(s) }, back: STEPS[i - 1]?.path, next: STEPS[i + 1]?.path };
}

export type SummarySection = { title: string; rows: [label: string, value: string, href: string][] };

/** Every answer as readable text. Used by the review step and the property details page. */
export function summary(l: Omit<Listing, "photos">, photoCount: number): SummarySection[] {
  const a = l.address;
  const p = (s: string) => `${BASE}/${s}`;
  const yes = (b: boolean) => (b ? "Yes" : "No");
  return [
    { title: "Basic information", rows: [
      ["Property type", TYPE_NAME[l.propertyType], BASE],
      ["How many", l.count === "one" ? "One" : `${l.numProperties}, ${l.sameAddress ? "at the same address" : "at different addresses"}`, p("count")],
      ["Listed elsewhere", l.otherSites.filter((s) => s !== "none").join(", ") || "Not listed on other websites", p("channels")],
      ["Listing link", l.listingUrl || "Not added", p("channels")],
      ["Address", a ? [a.street, a.unit, a.city, a.postcode, a.country].filter(Boolean).join(", ") : "Not added", p("location")],
      ["Channel manager", yes(l.channelManager === "yes"), p("channel-manager")],
    ] },
    { title: "Photos", rows: [["Photos", `${photoCount} uploaded`, p("photos")]] },
    { title: "Property setup", rows: [
      ["Languages spoken", l.languages.join(", ") || "Not added", p("languages")],
      ["Name", l.name || "Not added", p("details")],
      ["Description", l.description || "Not added", p("details")],
      ["Sleeps", plural(l.guests, "guest"), p("rooms")],
      ...l.bedrooms.map((b, i): [string, string, string] => [`Bedroom ${i + 1}`, Object.entries(b).filter(([, n]) => n).map(([t, n]) => `${n} ${t.toLowerCase()}${n > 1 ? "s" : ""}`).join(", ") || "No beds", p("rooms")]),
      ["Bathrooms", String(l.bathrooms), p("rooms")],
      ["Size", l.size ? `${l.size} m²` : "Not added", p("rooms")],
      ["Facilities", l.facilities.join(", ") || "Not added", p("facilities")],
      ["Breakfast", l.breakfast === "no" ? "Not offered" : l.breakfast === "included" ? "Included in the price" : `${inr(l.breakfastPrice)} per person, per day`, p("services")],
      ["Parking", l.parking === "no" ? "Not available" : l.parking === "free" ? "Free" : `${inr(l.parkingPrice)} per day`, p("services")],
      ["Check-in", `${l.inFrom} to ${l.inTo}`, p("house-rules")],
      ["Check-out", `${l.outFrom} to ${l.outTo}`, p("house-rules")],
      ["Children", l.children ? "Welcome" : "Not allowed", p("house-rules")],
      ["Smoking", l.smoking ? "Allowed" : "Not allowed", p("house-rules")],
      ["Parties and events", l.parties ? "Allowed" : "Not allowed", p("house-rules")],
      ["Pets", l.pets === "no" ? "Not allowed" : `${l.pets === "yes" ? "Allowed" : "On request"}, ${l.petFee ? `${inr(l.petFee)} per stay` : "no fee"}`, p("house-rules")],
      ["Host", l.hostName || "Not added", p("host")],
      ["About the host", l.hostAbout || "Not added", p("host")],
      ["Neighbourhood", l.neighbourhood || "Not added", p("host")],
    ] },
    { title: "Pricing and calendar", rows: [
      ["Price per night", l.price ? inr(l.price) : "Not added", p("price")],
      ["Cancellation", l.cancelDays < 0 ? "No free cancellation" : l.cancelDays === 0 ? "Free until the day of arrival" : `Free until ${plural(l.cancelDays, "day")} before arrival`, p("rate-plans")],
      ["Accidental bookings", l.grace ? "Free to cancel within 24 hours" : "No protection", p("rate-plans")],
      ["Non-refundable rate", l.nonRefundable ? `${l.nonRefundableOff}% off` : "Not offered", p("rate-plans")],
      ["Weekly rate", l.weekly ? `${l.weeklyOff}% off for 7 nights or more` : "Not offered", p("rate-plans")],
      ["First stay", l.start === "now" ? "As soon as possible" : l.startDate ? fmtDate(l.startDate) : "Not added", p("availability")],
      ["Open for bookings", `${plural(l.monthsAhead, "month")} ahead`, p("availability")],
      ["Minimum stay", plural(l.minStay, "night"), p("availability")],
    ] },
    { title: "Legal information", rows: [
      ["Owner", `${l.ownerName || "Not added"}${l.ownerType === "company" ? `, ${l.companyName}` : ""}`, p("owner")],
      ["Email", l.email || "Not added", p("owner")],
      ["Phone", l.phone || "Not added", p("owner")],
      ["Billing address", l.billingSame ? "Same as the property" : l.billingAddress, p("owner")],
      ["Tax registered", l.taxRegistered === "yes" ? `Yes, ${l.taxNumber}` : l.taxRegistered === "no" ? "No" : "Not added", p("agreement")],
      ["Licence", l.licence === "yes" ? l.licenceNumber : l.licence === "no" ? "None" : "Not added", p("agreement")],
      ["Agreement", l.certify && l.terms ? "Accepted" : "Not accepted yet", p("agreement")],
    ] },
  ];
}
