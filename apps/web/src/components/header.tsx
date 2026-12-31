"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme-toggle";

const publicLinks = [
  { label: "Discover", href: "/discover", menu: [{ label: "All work", href: "/discover" }, { label: "Stories", href: "/stories" }, { label: "Articles", href: "/articles" }, { label: "Research", href: "/research" }, { label: "Topics", href: "/topics" }, { label: "Authors", href: "/authors" }] },
  { label: "Platform", href: "/overview", menu: [{ label: "Overview", href: "/overview" }, { label: "Features", href: "/features" }, { label: "Research workspace", href: "/research-workspaces" }, { label: "Editorial studio", href: "/editorial-studio" }, { label: "Publishing", href: "/publishing" }] },
  { label: "Publications", href: "/publications", menu: [{ label: "Browse publications", href: "/publications" }, { label: "White papers", href: "/white-papers" }, { label: "Explore by topic", href: "/topics" }] },
  { label: "Publish", href: "/publishing", menu: [{ label: "Publishing workflow", href: "/publishing" }, { label: "White-paper writing guide", href: "/documentation/white-papers" }, { label: "Author guidelines", href: "/author-guidelines" }, { label: "Start a white paper", href: "/studio/white-papers" }] },
  { label: "Resources", href: "/documentation", menu: [{ label: "Documentation", href: "/documentation" }, { label: "Getting started", href: "/getting-started" }, { label: "Help centre", href: "/help" }, { label: "API & developers", href: "/developers" }, { label: "Editorial standards", href: "/editorial-standards" }] },
  { label: "About", href: "/about", menu: [{ label: "About THANATOS", href: "/about" }, { label: "Mission", href: "/mission" }, { label: "Approach", href: "/approach" }, { label: "Contact", href: "/contact" }] },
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
  const [inboxCountError, setInboxCountError] = useState("");

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    if (!userId) {
      setUnreadNotifications(null);
      setUnreadMessages(null);
      setInboxCountError("");
      return;
    }
    let active = true;
    setUnreadNotifications(null);
    setUnreadMessages(null);
    const refreshCounts = () => {
      if (document.visibilityState === "hidden") return;
      Promise.all([
        api<{ unreadCount: number }>("/notifications"),
        api<{ conversations: { unreadCount: number }[] }>("/messages/conversations")
      ]).then(([notifications, messages]) => {
        if (!active) return;
        setUnreadNotifications(notifications.unreadCount);
        setUnreadMessages(messages.conversations.reduce((total, conversation) => total + conversation.unreadCount, 0));
        setInboxCountError("");
      }).catch((problem: unknown) => {
        if (active) setInboxCountError(problem instanceof ApiError ? problem.message : "Inbox counts could not be loaded.");
      });
    };
    const refreshOnFocus = () => refreshCounts();
    void refreshCounts();
    window.addEventListener("focus", refreshOnFocus);
    window.addEventListener("thanatos:inbox-updated", refreshOnFocus);
    const interval = window.setInterval(refreshCounts, 60_000);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshOnFocus);
      window.removeEventListener("thanatos:inbox-updated", refreshOnFocus);
      window.clearInterval(interval);
    };
  }, [userId]);

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
      router.push("/signin");
      router.refresh();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not sign out. Please try again.");
    }
  }

  async function handleSignOutAndReturn() {
    setError("");
    try {
      await signOut();
      router.replace("/signin");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not sign out. Please try again.");
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Thanatos home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>THANATOS</span>
        </Link>
        <nav id="main-navigation" className={menuOpen ? "main-nav main-nav-open" : "main-nav"} aria-label="Main navigation">
          {publicLinks.map(({ label, href, menu }) => {
            const active = href === "/"
              ? pathname === "/"
              : pathname === href ||
                pathname.startsWith(`${href}/`) ||
                (label === "Publish" && (pathname === "/white-papers" || pathname === "/documentation/white-papers"));
            return (
              <div className="nav-menu" key={href}>
                <Link className={active ? "active" : ""} href={href} onClick={closeMenu}>{label}</Link>
                <div className="nav-dropdown" role="menu">
                  {menu.map((item) => <Link role="menuitem" href={item.href} key={item.href} onClick={closeMenu}><span>{item.label}</span><small>↗</small></Link>)}
                </div>
              </div>
            );
          })}
          <Link className="mobile-search-link" href="/search" onClick={closeMenu}>Search THANATOS</Link>
          {user && <Link className="mobile-studio-link" href="/studio" onClick={closeMenu}>Research studio</Link>}
          {user && <Link className="mobile-studio-link" href="/settings" onClick={closeMenu}>Account settings</Link>}
          {user && <Link className="mobile-inbox-link" href="/notifications" onClick={closeMenu}>Notifications{unreadNotifications ? ` (${unreadNotifications})` : ""}</Link>}
          {user && <Link className="mobile-inbox-link" href="/messages" onClick={closeMenu}>Messages{unreadMessages ? ` (${unreadMessages})` : ""}</Link>}
          {user && <Link className="mobile-inbox-link" href="/bookmarks" onClick={closeMenu}>Saved articles</Link>}
          <Link className="mobile-publish-link" href="/white-papers" onClick={closeMenu}>White papers</Link>
          <Link className="mobile-publish-link" href="/documentation/white-papers" onClick={closeMenu}>White-paper writing guide</Link>
          {!loading && !user && <Link className="mobile-studio-link" href="/signin?create=1" onClick={closeMenu}>Start publishing</Link>}
          {user && <button className="mobile-sign-in mobile-menu-sign-out" onClick={() => { closeMenu(); void handleSignOutAndReturn(); }}>Sign out</button>}
          {!loading && !user && <Link className="mobile-sign-in" href="/signin" onClick={closeMenu}>Sign in</Link>}
        </nav>
        <div className="header-actions">
          <Link className="search-link" href="/search" aria-label="Search THANATOS" title="Search THANATOS">
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
          </Link>
          {user && <>
            <Link className="header-channel-link" href="/notifications" aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ""}`} title="Notifications">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
              <span className="header-channel-label">Alerts</span>
              {unreadNotifications !== null && unreadNotifications > 0 && <span className="header-channel-count">{unreadNotifications > 99 ? "99+" : unreadNotifications}</span>}
            </Link>
            <Link className="header-channel-link" href="/messages" aria-label={`Messages${unreadMessages ? `, ${unreadMessages} unread` : ""}`} title="Messages">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v12H9l-5 4z" /><path d="M8 10h8M8 13h5" /></svg>
              <span className="header-channel-label">Messages</span>
              {unreadMessages !== null && unreadMessages > 0 && <span className="header-channel-count">{unreadMessages > 99 ? "99+" : unreadMessages}</span>}
            </Link>
            <Link className="header-saved-link" href="/bookmarks">Saved</Link>
          </>}
          <ThemeToggle />
          {loading ? <span className="loading-dot" aria-label="Loading account" /> : user ? (
            <>
              <Link className="mobile-header-link" href="/studio" aria-label="Open research studio">Studio</Link>
              <Link className="header-studio-link" href="/studio">Research studio</Link>
              <Link className="avatar-link" href="/settings" aria-label={`Account settings for ${user.name}`}>
                <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
              </Link>
              <Link className="text-button desktop-only" href="/settings">Account</Link>
              <button className="text-button desktop-only" onClick={handleSignOut}>Sign out</button>
            </>
          ) : (
            <>
              <Link className="mobile-header-link" href="/signin">Sign in</Link>
              <Link className="text-button sign-in-link" href="/signin">Sign in</Link>
              <Link className="button button-dark button-small header-cta" href="/signin?create=1">Start publishing <span aria-hidden="true">↗</span></Link>
            </>
          )}
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span />
          </button>
        </div>
      </header>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {user && inboxCountError && <div className="header-inbox-error" role="status" title={inboxCountError}>Inbox counts unavailable</div>}
    </>
  );
}
