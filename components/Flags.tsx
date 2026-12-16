// Round country flags, drawn here because Windows browsers don't show flag emoji.
// Each is simplified to a 60 x 60 square and cropped to a circle with CSS.

const rows = (...c: string[]) => c.map((f, i) => <rect key={i} y={(60 / c.length) * i} width="60" height={60 / c.length + 0.5} fill={f} />);
const cols = (...c: string[]) => c.map((f, i) => <rect key={i} x={(60 / c.length) * i} width={60 / c.length + 0.5} height="60" fill={f} />);
const field = (f: string) => <rect width="60" height="60" fill={f} />;
/** Nordic cross, with an optional inner cross */
const cross = (bg: string, outer: string, inner?: string) => <>{field(bg)}<path d="M23 0v60M0 30h60" stroke={outer} strokeWidth={inner ? 15 : 11} />{inner && <path d="M23 0v60M0 30h60" stroke={inner} strokeWidth="7" />}</>;
/** White strip with a toothed edge on the left */
const teeth = (bg: string, n: number) => {
  const h = 60 / n;
  return <>{field(bg)}<path fill="#fff" d={`M0 0H17${Array.from({ length: n }, (_, i) => `L25 ${h * (i + 0.5)}L17 ${h * (i + 1)}`).join("")}H0z`} /></>;
};
const star = (cx: number, cy: number, r: number, fill: string, turn = 0) => (
  <polygon fill={fill} points={Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2 + turn, d = i % 2 ? r * 0.382 : r;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(" ")} />
);

export const COUNTRIES: { code: string; name: string; art: React.ReactNode }[] = [
  { code: "AT", name: "Austria", art: rows("#C8102E", "#fff", "#C8102E") },
  { code: "BH", name: "Bahrain", art: teeth("#CE1126", 5) },
  { code: "BD", name: "Bangladesh", art: <>{field("#006A4E")}<circle cx="28" cy="30" r="15" fill="#F42A41" /></> },
  { code: "BE", name: "Belgium", art: cols("#000", "#FDDA24", "#EF3340") },
  { code: "DK", name: "Denmark", art: cross("#C8102E", "#fff") },
  { code: "FI", name: "Finland", art: cross("#fff", "#002F6C") },
  { code: "FR", name: "France", art: cols("#002654", "#fff", "#CE1126") },
  { code: "DE", name: "Germany", art: rows("#000", "#DD0000", "#FFCC00") },
  { code: "IN", name: "India", art: <>{rows("#FF9933", "#fff", "#138808")}<circle cx="30" cy="30" r="6" fill="none" stroke="#000080" strokeWidth="1.5" /></> },
  { code: "ID", name: "Indonesia", art: rows("#CE1126", "#fff") },
  { code: "IE", name: "Ireland", art: cols("#169B62", "#fff", "#FF883E") },
  { code: "IT", name: "Italy", art: cols("#008C45", "#F4F5F0", "#CD212A") },
  { code: "JP", name: "Japan", art: <>{field("#fff")}<circle cx="30" cy="30" r="15" fill="#BC002D" /></> },
  { code: "KW", name: "Kuwait", art: <>{rows("#007A3D", "#fff", "#CE1126")}<path d="M0 0l18 20v20L0 60z" fill="#000" /></> },
  { code: "NL", name: "Netherlands", art: rows("#AE1C28", "#fff", "#21468B") },
  { code: "NO", name: "Norway", art: cross("#BA0C2F", "#fff", "#00205B") },
  { code: "PL", name: "Poland", art: rows("#fff", "#DC143C") },
  { code: "QA", name: "Qatar", art: teeth("#8A1538", 9) },
  { code: "ES", name: "Spain", art: rows("#AA151B", "#F1BF00", "#F1BF00", "#AA151B") },
  { code: "SE", name: "Sweden", art: cross("#006AA7", "#FECC02") },
  { code: "CH", name: "Switzerland", art: <>{field("#DA291C")}<path d="M30 13v34M13 30h34" stroke="#fff" strokeWidth="11" /></> },
  { code: "TH", name: "Thailand", art: rows("#A51931", "#fff", "#2D2A4A", "#2D2A4A", "#fff", "#A51931") },
  { code: "TR", name: "Turkey", art: <>{field("#E30A17")}<circle cx="25" cy="30" r="14" fill="#fff" /><circle cx="28.5" cy="30" r="11" fill="#E30A17" />{star(42, 30, 6.5, "#fff", -Math.PI / 10)}</> },
  { code: "AE", name: "United Arab Emirates", art: <>{rows("#00843D", "#fff", "#000")}<rect width="18" height="60" fill="#C8102E" /></> },
  {
    code: "GB", name: "United Kingdom", art: (
      <>
        {field("#012169")}
        <path d="M0 0l60 60M60 0L0 60" stroke="#fff" strokeWidth="12" /><path d="M0 0l60 60M60 0L0 60" stroke="#C8102E" strokeWidth="5" />
        <path d="M30 0v60M0 30h60" stroke="#fff" strokeWidth="18" /><path d="M30 0v60M0 30h60" stroke="#C8102E" strokeWidth="10" />
      </>
    ),
  },
  {
    code: "US", name: "United States", art: (
      <>
        {rows(...Array.from({ length: 13 }, (_, i) => (i % 2 ? "#fff" : "#B22234")))}
        <rect width="32" height="32.5" fill="#3C3B6E" />
        {[10, 18, 26].flatMap((x) => [8, 16, 24].map((y) => <g key={`${x}-${y}`}>{star(x, y, 3, "#fff")}</g>))}
      </>
    ),
  },
  { code: "VN", name: "Vietnam", art: <>{field("#DA251D")}{star(30, 31, 17, "#FFFF00")}</> },
];

export const countryOf = (code: string) => COUNTRIES.find((c) => c.code === code);

/** Decorative: always shown next to, or inside something labelled with, the country's name. */
export const Flag = ({ code, size = 24 }: { code: string; size?: number }) => (
  <svg className="flag" width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">{countryOf(code)?.art}</svg>
);
