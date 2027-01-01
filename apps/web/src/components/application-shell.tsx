"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/layout/footer";
import { CommandPalette } from "@/components/command";

export function ApplicationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (event.key === "/") {
        const target = event.target as HTMLElement | null;
        if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
        if (target?.isContentEditable) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    const onOpenPalette = () => setPaletteOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("thanatos:open-palette", onOpenPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("thanatos:open-palette", onOpenPalette);
    };
  }, []);

  const privateEnvironment =
    pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname === "/feed" ||
    pathname === "/following" ||
    pathname === "/bookmarks" ||
    pathname === "/library" ||
    pathname.startsWith("/library/") ||
    pathname === "/reader" ||
    pathname.startsWith("/reader/") ||
    pathname === "/write" ||
    pathname.startsWith("/write/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    pathname === "/messages" ||
    pathname.startsWith("/messages/") ||
    pathname === "/notifications" ||
    pathname.startsWith("/editorial/") ||
    pathname === "/editorial-desk" ||
    pathname === "/settings" ||
    pathname.startsWith("/settings/") ||
    pathname === "/signin" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email";

  return (
    <>
      <Header />
      <div
        id="main-content"
        tabIndex={-1}
        className={privateEnvironment ? "application-main application-main-private" : "application-main"}
      >
        {children}
      </div>
      {!privateEnvironment && <Footer />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
