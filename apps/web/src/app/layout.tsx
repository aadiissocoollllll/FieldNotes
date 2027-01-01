import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Source_Serif_4 } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { ApplicationShell } from "@/components/application-shell";
import { canonicalSiteUrl } from "@/lib/server-config";
import "./styles.css";
import "@/styles/tokens.css";
import "@/styles/shell.css";
import "@/styles/editorial.css";
import "@/styles/docs-legal.css";
import "@/styles/workspace.css";
import "@/styles/product.css";

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap"
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap"
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(canonicalSiteUrl),
  title: { default: "THANATOS — Research, Editorial & Scholarly Publishing", template: "%s — THANATOS" },
  description: "Research the question. Preserve the record. Publish the knowledge.",
  applicationName: "THANATOS"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-scroll-behavior="smooth"
      className={`${sourceSerif4.variable} ${inter.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("thanatos-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}`
          }}
        />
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
