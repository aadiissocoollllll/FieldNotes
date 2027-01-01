import type { Metadata } from "next";
import { AuthProvider } from "@/lib/auth";
import { ApplicationShell } from "@/components/application-shell";
import { canonicalSiteUrl } from "@/lib/server-config";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/500.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./styles.css";
import "@/styles/tokens.css";
import "@/styles/shell.css";
import "@/styles/editorial.css";
import "@/styles/docs-legal.css";
import "@/styles/workspace.css";
import "@/styles/product.css";

export const metadata: Metadata = {
  metadataBase: new URL(canonicalSiteUrl),
  title: { default: "THANATOS — Research, Evidence & Knowledge Infrastructure", template: "%s — THANATOS" },
  description: "THANATOS is research, evidence, and knowledge infrastructure for editorial and scholarly publishing.",
  applicationName: "THANATOS"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("thanatos-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}` }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <AuthProvider>
          <ApplicationShell>{children}</ApplicationShell>
        </AuthProvider>
      </body>
    </html>
  );
}
