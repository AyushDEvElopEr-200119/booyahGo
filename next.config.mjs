/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a production build live next to the running dev server (e.g. NEXT_DIST_DIR=.next-prod).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The dev-only "N" badge covered the sidebar's footer links. Errors still show.
  devIndicators: false,
  // Visitors land on the sign-in page first.
  async redirects() {
    return [{ source: "/", destination: "/sign-in", permanent: false }];
  },
};
export default nextConfig;
