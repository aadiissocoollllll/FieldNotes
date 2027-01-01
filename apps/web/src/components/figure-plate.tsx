"use client";

import { useState } from "react";

type FigurePlateProps = {
  src: string;
  alt: string;
  figIndex: string;
  caption: string;
  meta?: string;
  overlayText?: string;
  aspect?: "3/2" | "16/10" | "4/3" | "16/9" | "4/5";
  variant?: "hero" | "editorial" | "research" | "publications";
  priority?: boolean;
};

function ArchitecturalFallback({ variant, figIndex }: { variant: NonNullable<FigurePlateProps["variant"]>; figIndex: string }) {
  return (
    <svg
      className="figure-plate-fallback"
      viewBox="0 0 900 600"
      role="img"
      aria-label={`Architectural plate ${figIndex}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={`grid-${figIndex}`} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(216,234,156,0.12)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="900" height="600" fill={variant === "research" ? "#162129" : variant === "publications" ? "#1c1f1c" : "#13221d"} />
      <rect width="900" height="600" fill={`url(#grid-${figIndex})`} />
      {variant === "hero" && (
        <g stroke="rgba(216,234,156,0.45)" fill="none" strokeWidth="1">
          <circle cx="450" cy="300" r="110" strokeDasharray="6 6" />
          <circle cx="450" cy="300" r="190" opacity="0.55" />
          <circle cx="450" cy="300" r="270" strokeDasharray="4 10" opacity="0.35" />
          <line x1="160" y1="300" x2="740" y2="300" opacity="0.4" />
          <line x1="450" y1="60" x2="450" y2="540" opacity="0.4" />
          <line x1="250" y1="150" x2="650" y2="450" stroke="#df8e75" opacity="0.65" />
          <circle cx="340" cy="218" r="5" fill="#d8ea9c" />
          <circle cx="560" cy="382" r="5" fill="#df8e75" />
          <circle cx="450" cy="300" r="7" fill="#13221d" stroke="#d8ea9c" strokeWidth="2" />
        </g>
      )}
      {variant === "editorial" && (
        <g stroke="rgba(216,234,156,0.4)" fill="none" strokeWidth="1">
          <rect x="130" y="100" width="290" height="400" />
          <rect x="460" y="100" width="310" height="185" />
          <rect x="460" y="315" width="310" height="185" stroke="#df8e75" />
          <line x1="170" y1="160" x2="380" y2="160" />
          <line x1="170" y1="205" x2="360" y2="205" opacity="0.6" />
          <line x1="170" y1="245" x2="340" y2="245" opacity="0.6" />
        </g>
      )}
      {variant === "research" && (
        <g stroke="rgba(155,199,227,0.45)" fill="none" strokeWidth="1">
          <path d="M120 460 L260 360 L400 390 L540 240 L680 210 L780 140" strokeWidth="1.7" />
          <line x1="120" y1="460" x2="780" y2="460" opacity="0.5" />
          <line x1="120" y1="120" x2="120" y2="460" opacity="0.5" />
          <circle cx="260" cy="360" r="5" fill="#9bc7e3" />
          <circle cx="400" cy="390" r="5" fill="#9bc7e3" />
          <circle cx="540" cy="240" r="5" fill="#df8e75" />
          <circle cx="680" cy="210" r="5" fill="#d8ea9c" />
        </g>
      )}
      {variant === "publications" && (
        <g stroke="rgba(216,234,156,0.38)" fill="none" strokeWidth="1">
          {[0, 1, 2, 3].map((idx) => (
            <rect key={idx} x={130 + idx * 170} y={130 + (idx % 2) * 35} width="145" height="310" />
          ))}
          <line x1="100" y1="490" x2="800" y2="490" stroke="#df8e75" opacity="0.6" />
        </g>
      )}
      <text x="48" y="64" fill="rgba(244,243,236,0.72)" fontFamily="IBM Plex Mono, monospace" fontSize="14" letterSpacing="3">
        {figIndex} · THANATOS ARCHIVE
      </text>
    </svg>
  );
}

/**
 * Architectural editorial plate. Renders a plain <img> (never next/image)
 * and gracefully falls back to a bespoke architectural SVG if the asset is unavailable.
 */
export function FigurePlate({
  src,
  alt,
  figIndex,
  caption,
  meta,
  overlayText,
  aspect = "3/2",
  variant = "hero",
  priority = false
}: FigurePlateProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="figure-plate">
      <div className="figure-plate-frame" data-aspect={aspect}>
        {failed ? (
          <ArchitecturalFallback variant={variant} figIndex={figIndex} />
        ) : (
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            onError={() => setFailed(true)}
          />
        )}
        <div className="figure-plate-scrim" aria-hidden="true" />
        {overlayText && (
          <div className="figure-plate-overlay">
            <span>{figIndex}</span>
            <span>{overlayText}</span>
          </div>
        )}
      </div>
      <figcaption className="figure-plate-caption">
        <strong>{figIndex}</strong>
        <span>{caption}</span>
        {meta && <span>{meta}</span>}
      </figcaption>
    </figure>
  );
}
