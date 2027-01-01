"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/notifications";

type NavDomain = {
  label: string;
  href: string;
  matchPrefixes: string[];
  menu: { label: string; href: string }[];
};

const NAV_DOMAINS: NavDomain[] = [
  {
    label: "Platform",
    href: "/overview",
    matchPrefixes: ["/overview", "/features", "/research-workspaces", "/editorial-studio", "/publishing", "/engineering"],
    menu: [
      { label: "Platform overview", href: "/overview" },
      { label: "Features", href: "/features" },
      { label: "Research workspace", href: "/research-workspaces" },
      { label: "Editorial studio", href: "/editorial-studio" },
      { label: "Publishing workflow", href: "/publishing" },
      { label: "Changelog", href: "/changelog" }
    ]
  },
  {
    label: "Research",
    href: "/research",
    matchPrefixes: ["/research", "/discover", "/stories", "/articles", "/topics", "/sections", "/white-papers", "/technical-reports", "/datasets"],
    menu: [
      { label: "Discover all work", href: "/discover" },
      { label: "Research hub", href: "/research" },
      { label: "Articles", href: "/articles" },
      { label: "White papers", href: "/white-papers" },
      { label: "Technical reports", href: "/technical-reports" },
      { label: "Datasets", href: "/datasets" },
      { label: "Topics", href: "/topics" }
    ]
  },
  {
    label: "Publications",
    href: "/publications",
    matchPrefixes: ["/publications", "/authors", "/editorial"],
    menu: [
      { label: "Browse publications", href: "/publications" },
      { label: "Editorial reporting", href: "/editorial" },
      { label: "Authors directory", href: "/authors" },
      { label: "Editorial standards", href: "/standards/editorial" },
      { label: "Submission guidelines", href: "/submission-guidelines" }
    ]
  },
  {
    label: "Resources",
    href: "/docs",
    matchPrefixes: ["/documentation", "/docs", "/getting-started", "/guides", "/help", "/developers", "/theory", "/trust", "/legal", "/about", "/mission", "/approach", "/contact"],
    menu: [
      { label: "Documentation", href: "/docs" },
      { label: "Getting started", href: "/docs/getting-started" },
      { label: "Tutorials handbook", href: "/docs/tutorials" },
      { label: "Publishing guide", href: "/docs/tutorials/publishing" },
      { label: "Account & security", href: "/docs/account" },
      { label: "Troubleshooting", href: "/docs/troubleshooting" },
      { label: "Developers & API", href: "/developers" },
      { label: "Theory essays", href: "/theory" },
      { label: "Trust & legal centre", href: "/trust" }
    ]
  }
];

export function Header() {
  const { user, loading, signOut } = useAuth();
  const userId = user?.id;
  const pathname = usePathname();
  const router = useRouter();
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState<number | null>(null);
  const [unreadMessages, setUnreadMessages] = useState<number | null>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!userId) {
      setUnreadNotifications(null);
      setUnreadMessages(null);
      return;
    }
    let active = true;
    const refreshCounts = () => {
      if (document.visibilityState === "hidden") return;
      Promise.all([
        api<{ unreadCount: number }>("/notifications"),
        api<{ conversations: { unreadCount: number }[] }>("/conversations")
      ])
        .then(([notifications, messages]) => {
          if (!active) return;
          setUnreadNotifications(notifications.unreadCount);
          setUnreadMessages(messages.conversations.reduce((total, c) => total + c.unreadCount, 0));
        })
        .catch(() => {
          // Silently degrade badge counts without interrupting header UX
        });
    };
    refreshCounts();
    window.addEventListener("focus", refreshCounts);
    window.addEventListener("thanatos:inbox-updated", refreshCounts);
    document.addEventListener("visibilitychange", refreshCounts);
    const interval = window.setInterval(refreshCounts, 30_000);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshCounts);
      window.removeEventListener("thanatos:inbox-updated", refreshCounts);
      document.removeEventListener("visibilitychange", refreshCounts);
      window.clearInterval(interval);
    };
  }, [userId]);

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
      setMenuOpen(false);
      router.push("/signin");
      router.refresh();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not sign out. Please try again.");
    }
  }

  const isAuthRoute = ["/signin", "/signup", "/forgot-password", "/reset-password", "/verify-email"].includes(pathname);
  if (isAuthRoute) {
    return (
      <header className="site-header auth-minimal-header">
        <div className="site-header-inner">
          <Link className="brand" href="/" aria-label="THANATOS home">
            <span className="brand-mark" aria-hidden="true">T</span>
            <span>THANATOS</span>
          </Link>
          <Link className="text-button" href="/">Back to home</Link>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" href="/" aria-label="THANATOS home" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark" aria-hidden="true">T</span>
            <span>THANATOS</span>
          </Link>

          <nav
            id="main-navigation"
            className={menuOpen ? "main-nav main-nav-open" : "main-nav"}
            aria-label="Main navigation"
          >
            {NAV_DOMAINS.map((domain) => {
              const active = domain.matchPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
              return (
                <div className="nav-menu" key={domain.label}>
                  <Link className={active ? "active" : ""} href={domain.href} onClick={() => setMenuOpen(false)}>
                    {domain.label}
                  </Link>
                  <div className="nav-dropdown" role="menu">
                    {domain.menu.map((item) => (
                      <Link role="menuitem" href={item.href} key={item.href} onClick={() => setMenuOpen(false)}>
                        <span>{item.label}</span>
                        <small aria-hidden="true">↗</small>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}

            {user && (
              <div className="nav-menu">
                <Link
                  className={pathname.startsWith("/studio") || pathname === "/following" || pathname === "/editorial-desk" ? "active" : ""}
                  href="/studio"
                  onClick={() => setMenuOpen(false)}
                >
                  Workspace
                </Link>
                <div className="nav-dropdown" role="menu">
                  <Link role="menuitem" href="/studio" onClick={() => setMenuOpen(false)}><span>Research studio</span><small>↗</small></Link>
                  <Link role="menuitem" href="/following" onClick={() => setMenuOpen(false)}><span>Your feed</span><small>↗</small></Link>
                  <Link role="menuitem" href="/editorial-desk" onClick={() => setMenuOpen(false)}><span>Editorial desk</span><small>↗</small></Link>
                  <Link role="menuitem" href="/messages" onClick={() => setMenuOpen(false)}><span>Messages</span><small>{unreadMessages || "↗"}</small></Link>
                  <Link role="menuitem" href="/notifications" onClick={() => setMenuOpen(false)}><span>Notifications</span><small>{unreadNotifications || "↗"}</small></Link>
                  <Link role="menuitem" href="/bookmarks" onClick={() => setMenuOpen(false)}><span>Saved reading list</span><small>↗</small></Link>
                  <Link role="menuitem" href="/settings" onClick={() => setMenuOpen(false)}><span>Account settings</span><small>↗</small></Link>
                </div>
              </div>
            )}

            <div className="mobile-drawer-actions">
              <button
                type="button"
                className="mobile-only-nav-item"
                onClick={() => {
                  setMenuOpen(false);
                  window.dispatchEvent(new Event("thanatos:open-palette"));
                }}
              >
                <span>Search &amp; command palette</span>
                <span aria-hidden="true">⌘K</span>
              </button>
              <Link className="mobile-only-nav-item" href="/search" onClick={() => setMenuOpen(false)}>Search page</Link>
              {user ? (
                <>
                  <Link className="mobile-only-nav-item" href="/studio" onClick={() => setMenuOpen(false)}>Open Studio ↗</Link>
                  <button type="button" className="mobile-only-nav-item" onClick={() => void handleSignOut()}>Sign out</button>
                </>
              ) : !loading && (
                <div className="mobile-drawer-cta-group">
                  <Link className="tn-btn" href="/signin" onClick={() => setMenuOpen(false)}>Sign in</Link>
                  <Link className="tn-btn tn-btn-primary" href="/signin?create=1" onClick={() => setMenuOpen(false)}>Start publishing ↗</Link>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop action group — shown strictly >= 1024px */}
          <div className="header-actions header-actions-desktop">
            <button
              type="button"
              className="cmd-trigger"
              aria-label="Open command palette"
              title="Search & jump (Cmd/Ctrl+K)"
              onClick={() => window.dispatchEvent(new Event("thanatos:open-palette"))}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
              <span className="cmd-trigger-label">Search</span>
              <kbd>⌘K</kbd>
            </button>

            {user && (
              <>
                <NotificationBell unreadCount={unreadNotifications} />
                <Link
                  className="header-icon-link"
                  href="/messages"
                  aria-label={`Messages${unreadMessages ? `, ${unreadMessages} unread` : ""}`}
                  title="Messages"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <rect x="3" y="5" width="18" height="14" rx="1" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  {unreadMessages !== null && unreadMessages > 0 && (
                    <span className="header-unread-badge">{unreadMessages > 99 ? "99+" : unreadMessages}</span>
                  )}
                </Link>
              </>
            )}

            <ThemeToggle />

            {loading ? (
              <span className="loading-dot" aria-label="Loading account" />
            ) : user ? (
              <>
                <Link className="header-studio-link" href="/studio">Studio</Link>
                <Link className="avatar-link" href="/settings" aria-label={`Account settings for ${user.name}`} title={user.name}>
                  <span className="avatar" style={{ width: 30, height: 30, fontSize: "0.9rem" }}>
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                </Link>
                <button className="text-button" type="button" onClick={() => void handleSignOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link className="text-button" href="/signin">Sign in</Link>
                <Link className="tn-btn tn-btn-primary tn-btn-sm" href="/signin?create=1">
                  Start publishing
                </Link>
              </>
            )}
          </div>

          {/* Mobile action group — shown strictly < 1024px */}
          <div className="header-actions header-actions-mobile">
            <button
              type="button"
              className="header-icon-link"
              aria-label="Open command palette"
              onClick={() => window.dispatchEvent(new Event("thanatos:open-palette"))}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
            </button>
            <ThemeToggle />
            <button
              className="mobile-menu-toggle"
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      {error && <div className="notice notice-error" role="alert" style={{ margin: "0 var(--gutter)" }}>{error}</div>}
    </>
  );
}
