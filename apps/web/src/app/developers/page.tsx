import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Developer portal", description: "Current THANATOS API capabilities and implementation status." };

export default function DevelopersPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero developer-portal-hero">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> DEVELOPER REFERENCE / 01</span>
          <h1>Build against the <em>implemented API.</em></h1>
          <p>The current application API is mounted at <code>/api/v1</code>. This portal documents the routes and limits present today; it does not describe an unsupported SDK or integration contract.</p>
          <div className="developer-api-stamp"><span>BASE PATH</span><code>/api/v1</code><span>JSON / HTTP</span></div>
        </div>
      </header>
      <section className="public-feed developer-portal-content">
        <div className="developer-surface-summary">
          <span className="eyebrow">CURRENT SURFACE</span>
          <h2>Know what is available.<br /><em>Know what is not.</em></h2>
          <p>Public discovery routes do not require a session. Research, authoring, files, and editorial operations require browser-session authentication and server-side authorization.</p>
          <Link className="button button-outline" href="/developers/api">Read the API overview <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="developer-capability-list">
          <article><span>01 / PUBLIC</span><div><h3>Published work</h3><p>Discover published articles, publications, and author pages through the public route group.</p></div><code>GET /public/articles</code></article>
          <article><span>02 / SESSION</span><div><h3>Authenticated workflows</h3><p>Use the web application&apos;s HttpOnly session cookie for protected account, research, writing, and editorial routes.</p></div><code>Cookie session</code></article>
          <article><span>03 / LIMITS</span><div><h3>Defined constraints</h3><p>Article and publication lists support numeric page/pageSize pagination with maximums. Cursor pagination, public SDKs, and webhook delivery are not currently available.</p></div><code>See reference</code></article>
        </div>
        <div className="documentation-group developer-reference-group">
          <header><div><span className="eyebrow">REFERENCE / ROUTES &amp; OPERATIONS</span><h2>Technical reference</h2></div><p>Start with the route inventory, then review security and response behavior before building a client.</p></header>
          <div className="documentation-card-grid">
            <Link className="documentation-card" href="/developers/quickstart"><span className="documentation-card-index">01</span><span className="documentation-card-copy"><b>Local quick start</b><small>Repository setup and service readiness checks.</small><code>/developers/quickstart</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/authentication"><span className="documentation-card-index">02</span><span className="documentation-card-copy"><b>Authentication</b><small>Session cookies, verification, and recovery.</small><code>/developers/authentication</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/api"><span className="documentation-card-index">03</span><span className="documentation-card-copy"><b>API overview</b><small>Public and protected route groups with current limits.</small><code>/developers/api</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/api/errors"><span className="documentation-card-index">04</span><span className="documentation-card-copy"><b>Error responses</b><small>HTTP status behavior and request identifiers.</small><code>/developers/api/errors</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/api/pagination"><span className="documentation-card-index">05</span><span className="documentation-card-copy"><b>Pagination</b><small>Numeric page and pageSize parameters; no cursor contract.</small><code>/developers/api/pagination</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/rate-limits"><span className="documentation-card-index">06</span><span className="documentation-card-copy"><b>Rate limits</b><small>Redis-backed controls for sensitive authentication actions.</small><code>/developers/rate-limits</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/security"><span className="documentation-card-index">07</span><span className="documentation-card-copy"><b>API security</b><small>Session handling, data boundaries, and safe integration practices.</small><code>/developers/security</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
            <Link className="documentation-card" href="/developers/changelog"><span className="documentation-card-index">08</span><span className="documentation-card-copy"><b>Changelog status</b><small>Current availability of public change history.</small><code>/developers/changelog</code></span><span className="documentation-card-arrow" aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
