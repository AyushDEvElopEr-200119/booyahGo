// Single source of truth for the hub navigation: the sidebar and route prefetching both read this.
export type NavLink = { label: string; href: string };
export type NavSection = { label: string; icon: "home" | "building" | "calendar" | "list" | "pencil" | "mail" | "finance"; href?: string; menu?: NavLink[]; isNew?: boolean };

export const NAV: NavSection[] = [
  { label: "Home", icon: "home", href: "/dashboard" },
  { label: "My properties", icon: "building", href: "/properties" },
  {
    label: "Calendar & pricing", icon: "calendar", menu: [
      { label: "Calendar", href: "/pricing/calendar" },
      { label: "Open/close rooms", href: "/pricing/open-close" },
      { label: "Copy yearly calendar", href: "/pricing/copy-year" },
      { label: "Rate plans", href: "/pricing/rate-plans" },
      { label: "Value adds", href: "/pricing/value-adds" },
      { label: "Availability planner", href: "/pricing/availability" },
      { label: "Pricing per guest", href: "/pricing/per-guest" },
      { label: "Mobile rates", href: "/pricing/mobile-rates" },
    ],
  },
  { label: "Reservations", icon: "list", href: "/reservations" },
  {
    label: "Property", icon: "pencil", menu: [
      { label: "Quality rating", href: "/property/quality-rating" },
      { label: "Property page score", href: "/property/page-score" },
      { label: "General info & property status", href: "/property/general-info" },
      { label: "VAT/tax/charges", href: "/property/taxes" },
      { label: "Photos", href: "/property/photos" },
      { label: "Property policies", href: "/property/policies" },
      { label: "Reservation policies", href: "/property/reservation-policies" },
      { label: "Facilities & services", href: "/property/facilities" },
      { label: "Room details", href: "/property/rooms" },
      { label: "Room amenities", href: "/property/amenities" },
      { label: "Your profile", href: "/property/profile" },
      { label: "View your descriptions", href: "/property/descriptions" },
    ],
  },
  {
    label: "Inbox", icon: "mail", menu: [
      { label: "Reservation messages", href: "/inbox/reservations" },
      { label: "Partner Hub messages", href: "/inbox/partner-hub" },
      { label: "Guest Q&A", href: "/inbox/guest-qa" },
    ],
  },
  {
    label: "Finance", icon: "finance", isNew: true, menu: [
      { label: "Invoices", href: "/finance/invoices" },
      { label: "Reservations statement", href: "/finance/statement" },
      { label: "Financial overview", href: "/finance/overview" },
      { label: "Finance settings", href: "/finance/settings" },
    ],
  },
];

export const FOOTER: NavLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Privacy and Cookie Statements", href: "/privacy" },
  { label: "FAQs", href: "/faqs" },
];

export const HUB_ROUTES = [...NAV.flatMap((s) => (s.href ? [s.href] : s.menu!.map((m) => m.href))), ...FOOTER.map((l) => l.href)];
