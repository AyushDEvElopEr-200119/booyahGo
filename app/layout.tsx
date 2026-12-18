import type { Metadata } from "next";
// Fonts are bundled from npm (no download from Google at build time, which can fail on CI/Vercel).
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-800.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/tajawal/arabic-500.css";
import "@fontsource/tajawal/arabic-700.css";
import "./globals.css";
import PrefetchRoutes from "@/components/PrefetchRoutes";

export const metadata: Metadata = {
  title: "BooyahGo · Partner Hub",
  description: "List and manage your property with BooyahGo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <PrefetchRoutes />
      </body>
    </html>
  );
}
