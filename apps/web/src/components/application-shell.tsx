"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/layout/footer";

export function ApplicationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const privateEnvironment = pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname === "/editorial" ||
    pathname.startsWith("/editorial/");

  return (
    <>
      {!privateEnvironment && <Header />}
      <div className={privateEnvironment ? "application-main application-main-private" : "application-main"}>{children}</div>
      {!privateEnvironment && <Footer />}
    </>
  );
}
