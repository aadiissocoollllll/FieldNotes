"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/layout/footer";

export function ApplicationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const privateEnvironment = pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname === "/feed" ||
    pathname === "/library" ||
    pathname.startsWith("/library/") ||
    pathname === "/write" ||
    pathname.startsWith("/write/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    pathname === "/messages" ||
    pathname.startsWith("/messages/") ||
    pathname === "/editorial" ||
    pathname.startsWith("/editorial/") ||
    pathname === "/settings" ||
    pathname === "/messages" ||
    pathname === "/signin" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email";

  return (
    <>
      <Header />
      <div className={privateEnvironment ? "application-main application-main-private" : "application-main"}>{children}</div>
      {!privateEnvironment && <Footer />}
    </>
  );
}
