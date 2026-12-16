import Link from "next/link";
import { Page, Table } from "@/components/hub/ui";
import { BRAND } from "@/lib/brand";

export const metadata = { title: `Privacy and Cookie Statements · ${BRAND}` };

// Describes what the app does today: everything stays in the browser.
// Rewrite it, with legal review, before connecting a server, sign-in, payments or analytics.
const SECTIONS = [
  { id: "short", title: "In short" },
  { id: "collect", title: "What you enter" },
  { id: "where", title: "Where it is kept" },
  { id: "others", title: "Who else is involved" },
  { id: "delete", title: "How to delete it" },
  { id: "cookies", title: "Cookie statement" },
  { id: "changes", title: "Changes" },
];

export default function PrivacyPage() {
  return (
    <Page section="Legal" title="Privacy and Cookie Statements" lead="Last updated 17 December 2026">
      <div className="doc">
        <nav className="doc-nav" aria-label="On this page">
          {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
        </nav>

        <article className="doc-text">
          <section id="short">
            <h2>In short</h2>
            <p>This version of {BRAND} Partner Hub works entirely in your browser. What you type and the photos you add stay on your device. We don&apos;t receive them, sell them or use them for advertising, and we don&apos;t set any cookies.</p>
          </section>

          <section id="collect">
            <h2>What you enter</h2>
            <ul>
              <li><b>Property details:</b> the name, address, photos, rooms, facilities, rules and prices.</li>
              <li><b>Owner details:</b> a name, email, phone number, billing address, and tax or licence number if you have one.</li>
              <li><b>Your account:</b> the name, email and phone number you give when you sign up. They also fill in the owner details of a new property, and you can change them there.</li>
              <li><b>Passwords:</b> the sign-up and sign-in pages never save or send the password you type. Please don&apos;t use one from another site.</li>
            </ul>
          </section>

          <section id="where">
            <h2>Where it is kept</h2>
            <p>Nobody else can see this information unless they use the same browser on the same device.</p>
            <Table>
              <thead><tr><th>What</th><th>Where</th><th>How long</th></tr></thead>
              <tbody>
                <tr><td>Properties you add</td><td>This browser</td><td>Until you remove them</td></tr>
                <tr><td>An unfinished property</td><td>This browser</td><td>Until you add it or start again</td></tr>
                <tr><td>Your account name, email and phone</td><td>This browser</td><td>Until you clear your browser data</td></tr>
                <tr><td>The country you choose</td><td>This browser</td><td>Until you clear your browser data</td></tr>
                <tr><td>Changes to calendar, inbox, finance and property settings</td><td>The open page only</td><td>Until you refresh or close it</td></tr>
              </tbody>
            </Table>
          </section>

          <section id="others">
            <h2>Who else is involved</h2>
            <p><b>OpenStreetMap</b> supplies the maps. When a page shows a map, your browser asks OpenStreetMap for it, so they receive your IP address and the area shown. Their <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noreferrer">privacy policy</a> covers how they use it.</p>
            <p><b>The company that hosts this website</b> may keep ordinary technical records of visits, such as IP addresses and the time of each request.</p>
          </section>

          <section id="delete">
            <h2>How to delete it</h2>
            <ul>
              <li><b>One property:</b> open it in <Link href="/properties">My properties</Link> and choose Remove property. Its photos are deleted too.</li>
              <li><b>An unfinished property:</b> go to <Link href="/list-property">Add new property</Link> and choose Start again.</li>
              <li><b>Everything:</b> clear the site data for this website in your browser settings. This can&apos;t be undone.</li>
            </ul>
          </section>

          <section id="cookies">
            <h2>Cookie statement</h2>
            <p>Cookies are small files a website saves in your browser. This site sets none: no advertising, no analytics and no tracking.</p>
            <p>It does use your browser&apos;s own storage, which is similar, to remember your account, the properties you add and the country you choose. That storage is only used to make the site work, and it is never shared with us.</p>
            <p>Maps from OpenStreetMap load inside our pages and may set cookies of their own. You can block these in your browser settings. The rest of the site will still work.</p>
          </section>

          <section id="changes">
            <h2>Changes</h2>
            <p>If the site starts storing information on a server, or begins using cookies, this page must be updated first and the date at the top will change.</p>
          </section>
        </article>
      </div>
    </Page>
  );
}
