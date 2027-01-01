export type FooterLink = {
  label: string;
  href: string;
  availability: "available" | "draft";
};

export type FooterGroup = {
  title: string;
  links: FooterLink[];
};

export const footerGroups: FooterGroup[] = [
  {
    title: "Explore",
    links: [
      { label: "Discover", href: "/discover", availability: "available" },
      { label: "Your feed", href: "/following", availability: "available" },
      { label: "Research", href: "/research", availability: "available" },
      { label: "Editorial", href: "/editorial", availability: "available" },
      { label: "Publications", href: "/publications", availability: "available" },
      { label: "Authors", href: "/authors", availability: "available" },
      { label: "Topics", href: "/topics", availability: "available" }
    ]
  },
  {
    title: "Platform",
    links: [
      { label: "Overview", href: "/overview", availability: "available" },
      { label: "Research studio", href: "/studio", availability: "available" },
      { label: "Editorial desk", href: "/editorial-desk", availability: "available" },
      { label: "Messages", href: "/messages", availability: "available" },
      { label: "Features", href: "/features", availability: "available" },
      { label: "Changelog", href: "/changelog", availability: "available" },
      { label: "Developers", href: "/developers", availability: "available" }
    ]
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/docs", availability: "available" },
      { label: "Getting started", href: "/docs/getting-started", availability: "available" },
      { label: "Tutorials handbook", href: "/docs/tutorials", availability: "available" },
      { label: "Publishing guide", href: "/docs/tutorials/publishing", availability: "available" },
      { label: "Account & security", href: "/docs/account", availability: "available" },
      { label: "Troubleshooting", href: "/docs/troubleshooting", availability: "available" },
      { label: "Theory essays", href: "/theory", availability: "available" },
      { label: "Support requests", href: "/support", availability: "available" }
    ]
  },
  {
    title: "Institution",
    links: [
      { label: "About", href: "/about", availability: "available" },
      { label: "Our mission", href: "/mission", availability: "available" },
      { label: "Our approach", href: "/approach", availability: "available" },
      { label: "Trust & governance", href: "/trust", availability: "draft" },
      { label: "Contact", href: "/contact", availability: "available" }
    ]
  },
  {
    title: "Legal",
    links: [
      { label: "Legal centre", href: "/legal", availability: "draft" },
      { label: "Terms", href: "/legal/terms", availability: "draft" },
      { label: "Privacy", href: "/legal/privacy", availability: "draft" },
      { label: "Cookies", href: "/legal/cookies", availability: "draft" },
      { label: "Research integrity", href: "/legal/research-integrity", availability: "draft" },
      { label: "Copyright", href: "/legal/copyright", availability: "draft" },
      { label: "Security", href: "/legal/security", availability: "draft" },
      { label: "Accessibility", href: "/legal/accessibility", availability: "draft" },
      { label: "Editorial standards", href: "/editorial-standards", availability: "draft" }
    ]
  }
];
