import Link from "next/link";
import type { ReactNode } from "react";
export { FigurePlate } from "@/components/figure-plate";

export function EditorialHero({
  eyebrow,
  title,
  lead,
  actions,
  aside,
  inverse = false
}: {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  actions?: ReactNode;
  aside?: ReactNode;
  inverse?: boolean;
}) {
  return (
    <section className={inverse ? "tn-editorial-hero tn-editorial-hero-inverse" : "tn-editorial-hero"}>
      <div className={aside ? "tn-editorial-hero-inner" : "tn-editorial-hero-inner tn-editorial-hero-single"}>
        <div>
          <span className="tn-eyebrow" style={inverse ? { color: "var(--fg-inverse-muted)" } : undefined}>{eyebrow}</span>
          <h1>{title}</h1>
          <p className="tn-editorial-hero-lead">{lead}</p>
          {actions && <div className="tn-editorial-hero-actions">{actions}</div>}
        </div>
        {aside && <div>{aside}</div>}
      </div>
    </section>
  );
}

export function SectionBlock({
  id,
  eyebrow,
  title,
  lead,
  action,
  tone = "default",
  children
}: {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  lead?: string;
  action?: ReactNode;
  tone?: "default" | "subtle" | "inverse";
  children: ReactNode;
}) {
  const cls =
    tone === "inverse"
      ? "tn-section-block tn-section-block-inverse"
      : tone === "subtle"
        ? "tn-section-block tn-section-block-subtle"
        : "tn-section-block";

  return (
    <section id={id} className={cls}>
      <div className="tn-section-inner">
        {(eyebrow || title || lead || action) && (
          <div className="tn-section-head">
            <div>
              {eyebrow && <span className="tn-eyebrow" style={tone === "inverse" ? { color: "var(--fg-inverse-muted)" } : undefined}>{eyebrow}</span>}
              {title && <h2>{title}</h2>}
            </div>
            {lead && <p className="tn-section-lead">{lead}</p>}
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function FeatureGrid({ columns = 3, children }: { columns?: 2 | 3 | 4; children: ReactNode }) {
  const cls = columns === 2 ? "tn-grid tn-grid-2" : columns === 4 ? "tn-grid tn-grid-4" : "tn-grid";
  return <div className={cls}>{children}</div>;
}

export function CapabilityCard({
  index,
  icon,
  title,
  description,
  href,
  cta = "Read more",
  badge
}: {
  index?: string;
  icon?: string;
  title: string;
  description: string;
  href?: string;
  cta?: string;
  badge?: string;
}) {
  const indexNumber = index?.trim().match(/^\d+/)?.[0];
  const showIcon = icon && !(indexNumber && icon.trim() === indexNumber);
  const showBadge = badge && !(indexNumber && badge.trim() === indexNumber);
  const inner = (
    <>
      {(index || icon || badge) && (
        <div className="tn-card-top">
          <span className="tn-card-num">{index || badge || ""}</span>
          {showIcon ? (
            <span className="tn-card-icon" aria-hidden="true">{icon}</span>
          ) : showBadge && index ? (
            <span className="tn-badge">{badge}</span>
          ) : null}
        </div>
      )}
      <h3 className="tn-card-title">{title}</h3>
      <p className="tn-card-body">{description}</p>
      {href && (
        <span className="tn-card-footer">
          <span>{cta}</span>
          <span aria-hidden="true">↗</span>
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className="tn-card">
        {inner}
      </Link>
    );
  }
  return <article className="tn-card">{inner}</article>;
}

export function ProcessSteps({ steps }: { steps: { num: string; title: string; body: string }[] }) {
  return (
    <ol className="tn-process-list">
      {steps.map((step) => (
        <li className="tn-process-item" key={step.num}>
          <span className="tn-process-num">{step.num}</span>
          <div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function AudienceList({ items }: { items: { code: string; title: string; body: string }[] }) {
  return (
    <div className="tn-audience-grid">
      {items.map((item) => (
        <article className="tn-audience-card" key={item.code}>
          <span className="tn-card-num">{item.code}</span>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </article>
      ))}
    </div>
  );
}

export function EmptyState({
  icon = "◇",
  title,
  description,
  action
}: {
  icon?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="tn-empty-state">
      <span className="tn-card-icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
