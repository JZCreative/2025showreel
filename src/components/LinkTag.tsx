import React from "react";
import { interpolate, Easing } from "remotion";

// ============================================================
// LinkTag — 小字链接展示
// ============================================================

interface LinkTagProps {
  link?: string;
  visible: number; // 0→1
  accent: string;
  delay?: number;
}

export const LinkTag: React.FC<LinkTagProps> = ({ link, visible, accent }) => {
  if (!link) return null;

  const opacity = interpolate(visible, [0, 1], [0, 0.65], {
    extrapolateLeft: "clamp",
  });
  const translateY = interpolate(visible, [0, 1], [8, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
  });

  // 截断长链接
  const displayLink = link.length > 42 ? link.substring(0, 40) + "..." : link;

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        display: "flex",
        alignItems: "center",
        gap: 4,
        fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
        fontSize: 9,
        color: "rgba(26,26,26,0.45)",
        lineHeight: 1.4,
      }}
    >
      <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
        <path
          d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{displayLink}</span>
    </div>
  );
};

// ============================================================
// WorkLabel — 作品名称标签
// ============================================================

interface WorkLabelProps {
  name: string;
  visible: number;
  accent: string;
}

export const WorkLabel: React.FC<WorkLabelProps> = ({ name, visible, accent }) => {
  const opacity = interpolate(visible, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
  });
  const translateY = interpolate(visible, [0, 1], [10, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        display: "flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      <div
        style={{
          width: 4,
          height: 4,
          borderRadius: "50%",
          background: accent,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontFamily: "'Inter', 'Noto Sans SC', sans-serif",
          fontSize: 14,
          fontWeight: 600,
          color: "#1A1A1A",
          letterSpacing: "0.01em",
        }}
      >
        {name}
      </span>
    </div>
  );
};
