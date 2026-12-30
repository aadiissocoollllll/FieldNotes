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
      { label: "Research", href: "/research", availability: "available" },
      { label: "Editorial", href: "/editorial", availability: "available" },
      { label: "Publications", href: "/publications", availability: "available" },
      { label: "White papers", href: "/white-papers", availability: "available" },
      { label: "Authors", href: "/authors", availability: "available" },
      { label: "Topics", href: "/topics", availability: "available" }
    ]
  },
  {
    title: "Platform",
    links: [
      { label: "Overview", href: "/overview", availability: "available" },
      { label: "Research workspace", href: "/research-workspaces", availability: "available" },
      { label: "Research studio", href: "/studio", availability: "available" },
      { label: "Features", href: "/features", availability: "available" },
      { label: "Engineering", href: "/engineering", availability: "available" },
      { label: "Developers", href: "/developers", availability: "available" }
    ]
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/documentation", availability: "available" },
      { label: "Getting started", href: "/getting-started", availability: "available" },
      { label: "Guides", href: "/guides", availability: "available" },
      { label: "Help centre", href: "/help", availability: "available" },
      { label: "Contact support", href: "/contact", availability: "available" },
      { label: "Support requests", href: "/support", availability: "available" }
    ]
  },
  {
    title: "About",
    links: [
      { label: "About", href: "/about", availability: "available" },
      { label: "Our mission", href: "/mission", availability: "available" },
      { label: "Our approach", href: "/approach", availability: "available" },
      { label: "Contact", href: "/contact", availability: "available" }
    ]
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/legal/privacy", availability: "draft" },
      { label: "Terms", href: "/legal/terms", availability: "draft" },
      { label: "Cookies", href: "/legal/cookies", availability: "draft" },
      { label: "Content policy", href: "/legal/content-policy", availability: "draft" },
      { label: "Copyright", href: "/legal/copyright", availability: "draft" },
      { label: "Accessibility", href: "/legal/accessibility", availability: "draft" },
      { label: "Security", href: "/legal/security", availability: "draft" },
      { label: "Community guidelines", href: "/legal/community-guidelines", availability: "draft" },
      { label: "AI policy", href: "/legal/ai-policy", availability: "draft" },
      { label: "Author guidelines", href: "/author-guidelines", availability: "draft" },
      { label: "Editorial standards", href: "/editorial-standards", availability: "draft" }
    ]
  }
];
