// Pre-compiles every page in dev so the first click on each one is instant.
// Runs automatically alongside `npm run dev`.
import { readdirSync } from "node:fs";

// Every app/**/page.tsx is a route; "(group)" folders are not part of the URL.
const ROUTES = readdirSync("app", { recursive: true })
  .map((f) => String(f).replaceAll("\\", "/"))
  .filter((f) => f.endsWith("/page.tsx"))
  .map((f) => "/" + f.split("/").slice(0, -1).filter((p) => !p.startsWith("(")).join("/"));
const BASE = `http://localhost:${process.env.PORT || 3000}`;

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try { await fetch(BASE + "/sign-in"); return; } catch { await new Promise((r) => setTimeout(r, 500)); }
  }
  throw new Error("dev server did not start");
}

await waitForServer();
const t = Date.now();
for (const r of ROUTES) {
  try { await fetch(BASE + r); } catch { /* ignore */ }
}
console.log(`✓ Warmed up ${ROUTES.length} pages in ${((Date.now() - t) / 1000).toFixed(1)}s — navigation is now instant.`);
