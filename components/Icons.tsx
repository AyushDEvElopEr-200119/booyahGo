import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 24, props: P) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export const HomeIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5h4v5M17 4v2.5M19 4v4" />
  </svg>
);
export const BuildingIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M5 20.5v-17h9v17M14 9h5v11.5M3 20.5h18M8 7.5h3M8 11h3M8 14.5h3M16.5 12.5v.5M16.5 16v.5" />
  </svg>
);
export const CalendarIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
  </svg>
);
export const ListIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="5" cy="6" r="1.5" /><circle cx="5" cy="12" r="1.5" /><circle cx="5" cy="18" r="1.5" />
    <path d="M9.5 6H21M9.5 12H21M9.5 18H21" />
  </svg>
);
export const PencilIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M15.5 4.5l4 4L8 20H4v-4L15.5 4.5zM13 7l4 4" />
  </svg>
);
export const MailIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <rect x="3" y="5.5" width="18" height="13" rx="1" />
    <path d="M3.5 6l8.5 7 8.5-7M3.5 18l6.5-6M20.5 18l-6.5-6" />
  </svg>
);
export const FinanceIcon = ({ size = 28, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M4 3.5h16v11l-5.5 6H4z M14.5 20.5v-6H20" />
    <path d="M8 8h8M8 11.5h5" />
  </svg>
);
export const SearchIcon = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}>
    <circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" />
  </svg>
);
export const UserIcon = ({ size = 26, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="9.5" /><circle cx="12" cy="10" r="3.5" />
    <path d="M5.5 18.5c1.5-2.5 3.8-3.5 6.5-3.5s5 1 6.5 3.5" />
  </svg>
);
export const ChevronDown = ({ size = 14, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}><path d="M6 9l6 6 6-6" /></svg>
);
export const ChevronRight = ({ size = 18, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}><path d="M9 6l6 6-6 6" /></svg>
);
export const ChevronLeft = ({ size = 18, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}><path d="M15 6l-6 6 6 6" /></svg>
);
export const UpDownIcon = ({ size = 16, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}><path d="M8 9l4-4 4 4M8 15l4 4 4-4" /></svg>
);
export const EyeIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}>
    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" />
  </svg>
);
export const PinIcon = ({ size = 16, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...p}>
    <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
  </svg>
);
export const LockIcon = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}><rect x="5" y="10.5" width="14" height="10" rx="1.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" /></svg>
);
export const SignInIcon = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}><circle cx="12" cy="12" r="9.5" /><path d="M7 12h10M13 8l4 4-4 4" /></svg>
);
export const SignOutIcon = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M10 12h10M16 8l4 4-4 4" /></svg>
);
export const CheckIcon = ({ size = 14, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const CloseIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const CameraIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M3 8h4l2-2.5h6L17 8h4v11H3z" /><circle cx="12" cy="13" r="3.5" />
  </svg>
);
export const ImageIcon = ({ size = 90, ...p }: P) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 90 70" aria-hidden {...p}>
    <rect width="90" height="70" fill="currentColor" />
    <circle cx="66" cy="20" r="9" fill="#fff" />
    <path d="M0 70 30 32l22 26 12-12 26 24z" fill="#fff" />
  </svg>
);
export const ThumbIcon = ({ size = 24, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M7 10.5V20H3.5v-9.5zM7 10.5l4-7c1.5 0 2.5 1 2.5 2.5L13 9.5h6a2 2 0 0 1 2 2.3l-1.2 6.5A2 2 0 0 1 17.8 20H7" />
  </svg>
);
export const InfoIcon = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)} style={{ color: "#bf7a24", ...p.style }}>
    <circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.5" strokeWidth={2} />
  </svg>
);
export const QuickIcon = ({ size = 16, ...p }: P) => (
  <svg {...base(size, p)} strokeWidth={2}><path d="M3 6h10M3 11h7M3 16h5" /><circle cx="16.5" cy="14.5" r="5" /><path d="M14.5 14.5l1.5 1.5 2.5-3" /></svg>
);
export const GreenCheck = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="11" fill="#008009" />
    <path d="M7 12.5l3.5 3.5L17 9" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const WarnCircle = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="10" fill="none" stroke="#bf7a24" strokeWidth="1.5" />
    <path d="M12 7v6.5M12 16.5v.5" stroke="#bf7a24" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/* ---- Property illustrations (blue, flat) ---- */
const NAVY = "#0f4a3d";
const BLUE = "#d8923a";
export const ApartmentArt = ({ size = 48 }: { size?: number }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 40 48" aria-hidden>
    <path d="M2 10 8 2h24l6 8z" fill={NAVY} />
    <rect x="6" y="10" width="28" height="36" fill="#fff" stroke={NAVY} strokeWidth="2" />
    <rect x="10" y="14" width="20" height="7" fill="#d9d9d9" />
    <rect x="10" y="23" width="20" height="7" fill={BLUE} />
    <rect x="10" y="32" width="20" height="7" fill="#d9d9d9" />
  </svg>
);
export const HouseArt = ({ size = 52 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" aria-hidden>
    <path d="M3 22 26 4l23 18z" fill={NAVY} />
    <rect x="9" y="22" width="34" height="26" fill="#fff" stroke={NAVY} strokeWidth="2" />
    <rect x="14" y="27" width="24" height="16" fill={BLUE} />
    <rect x="35" y="7" width="5" height="9" fill={NAVY} />
  </svg>
);
export const MultiHouseArt = ({ size = 52 }: { size?: number }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 60 48" aria-hidden>
    <g opacity=".45">
      <path d="M2 22 14 12l12 10z" fill={NAVY} /><rect x="5" y="22" width="18" height="18" fill="#d7e6e0" />
      <path d="M34 22 46 12l12 10z" fill={NAVY} /><rect x="37" y="22" width="18" height="18" fill="#d7e6e0" />
    </g>
    <path d="M14 20 30 7l16 13z" fill={NAVY} />
    <rect x="18" y="20" width="24" height="24" fill="#fff" stroke={NAVY} strokeWidth="2" />
    <rect x="22" y="25" width="16" height="15" fill={BLUE} />
  </svg>
);
export const HotelArt = ({ size = 44 }: { size?: number }) => (
  <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden>
    <path d="M2 8 8 2h24l6 6z" fill={NAVY} />
    <rect x="5" y="8" width="30" height="34" fill="#fff" stroke={NAVY} strokeWidth="2" />
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <rect key={`${r}${c}`} x={9 + c * 8} y={12 + r * 9} width="6" height="6" fill={(r + c) % 2 ? "#d9d9d9" : BLUE} />
      ))
    )}
  </svg>
);
export const TentArt = ({ size = 52 }: { size?: number }) => (
  <svg width={size} height={size * 0.85} viewBox="0 0 52 44" aria-hidden>
    <path d="M2 42 20 4l18 38z" fill={NAVY} />
    <path d="M20 14 12 42h16z" fill="#fff" />
    <path d="M20 22l-4 20h8z" fill={BLUE} />
    <path d="M44 14c-5 4-6 12-1 16h2c5-4 4-12-1-16z M44 28v14" fill={BLUE} stroke={BLUE} strokeWidth="1.5" />
  </svg>
);
export const PinArt = ({ size = 44 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden>
    <ellipse cx="22" cy="40" rx="9" ry="2.5" fill="#e3e3e3" />
    <path d="M22 2c-8 0-14 6-14 14 0 10 14 24 14 24s14-14 14-24C36 8 30 2 22 2z" fill={NAVY} />
    <circle cx="22" cy="16" r="5" fill="#fff" />
  </svg>
);
export const MultiPinArt = ({ size = 52 }: { size?: number }) => (
  <svg width={size} height={size * 0.85} viewBox="0 0 60 50" aria-hidden>
    <g fill="#7fa596">
      <path d="M12 12c-5 0-9 4-9 9 0 6 9 15 9 15s9-9 9-15c0-5-4-9-9-9z" />
      <path d="M48 12c-5 0-9 4-9 9 0 6 9 15 9 15s9-9 9-15c0-5-4-9-9-9z" />
    </g>
    <path d="M30 2c-8 0-13 6-13 13 0 10 13 24 13 24s13-14 13-24c0-7-5-13-13-13z" fill={NAVY} />
    <circle cx="30" cy="15" r="4.5" fill="#fff" />
    <ellipse cx="30" cy="46" rx="9" ry="2.5" fill="#e3e3e3" />
  </svg>
);
