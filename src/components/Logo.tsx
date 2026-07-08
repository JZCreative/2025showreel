import React from "react";
import { interpolate, Easing } from "remotion";
import { INTRO_FRAMES, TOTAL_FRAMES, OUTRO_FRAMES } from "../data/scenes";

// ============================================================
// Logo / Title — 工作室品牌标识
// ============================================================

export const StudioLogo: React.FC<{ frame: number }> = ({ frame }) => {
  // Intro 阶段淡入，Outro 阶段重现
  const introOpacity = interpolate(
    frame,
    [INTRO_FRAMES - 30, INTRO_FRAMES],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const outroOpacity = interpolate(
    frame,
    [TOTAL_FRAMES - OUTRO_FRAMES, TOTAL_FRAMES - OUTRO_FRAMES + 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  // 场景阶段：左上角常驻
  const sceneOpacity = interpolate(
    frame,
    [INTRO_FRAMES, INTRO_FRAMES + 20],
    [1, 0.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isOutro = frame >= TOTAL_FRAMES - OUTRO_FRAMES;
  const opacity = isOutro ? outroOpacity : Math.max(introOpacity, sceneOpacity);

  // Outro 阶段：居中大 Logo
  if (isOutro) {
    const scaleProgress = interpolate(
      frame,
      [TOTAL_FRAMES - OUTRO_FRAMES, TOTAL_FRAMES - OUTRO_FRAMES + 40],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.1)) }
    );
    return (
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${scaleProgress})`,
          opacity,
          textAlign: "center",
        }}
      >
        <LogoMark size={80} />
        <div
          style={{
            marginTop: 20,
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 42,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#1A1A1A",
          }}
        >
          JZ Creative Studio
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 14,
            color: "rgba(26,26,26,0.4)",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
          }}
        >
          2025 Showreel
        </div>
      </div>
    );
  }

  // 常驻左上角小 Logo
  return (
    <div
      style={{
        position: "absolute",
        top: 36,
        left: 48,
        opacity,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <LogoMark size={28} />
      <div>
        <div
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 15,
            fontWeight: 700,
            color: "#1A1A1A",
            letterSpacing: "-0.01em",
            lineHeight: 1,
          }}
        >
          JZ Creative Studio
        </div>
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 9,
            color: "rgba(26,26,26,0.35)",
            letterSpacing: "0.1em",
            marginTop: 2,
          }}
        >
          2025 SHOWREEL
        </div>
      </div>
    </div>
  );
};

// ---- Logo 图标 ----

const LogoMark: React.FC<{ size: number }> = ({ size }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {/* 外环 */}
      <circle
        cx="32"
        cy="32"
        r="28"
        fill="none"
        stroke="#1A1A1A"
        strokeWidth="2"
      />
      {/* J 字母（几何化） */}
      <path
        d="M 38 18 L 38 38 Q 38 46 30 46 Q 22 46 22 38"
        fill="none"
        stroke="#1A1A1A"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* 强调点 */}
      <circle cx="38" cy="18" r="3" fill="#FF5A36" />
    </svg>
  );
};

// ============================================================
// IntroTitle — 开场标题动画
// ============================================================

export const IntroTitle: React.FC<{ frame: number }> = ({ frame }) => {
  const titleOpacity = interpolate(frame, [20, 50, 120, 150], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [20, 50], [30, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subtitleOpacity = interpolate(frame, [40, 70, 120, 150], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, calc(-50% + ${titleY}px))`,
        textAlign: "center",
        opacity: titleOpacity,
      }}
    >
      <div
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 64,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          color: "#1A1A1A",
          lineHeight: 1,
        }}
      >
        JZ Creative Studio
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 16,
          color: "rgba(26,26,26,0.4)",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          opacity: subtitleOpacity,
        }}
      >
        2025 Showreel · Particle Universe
      </div>
    </div>
  );
};
