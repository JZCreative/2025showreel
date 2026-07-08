import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * 浅色点阵网格背景 — MG 风格的微妙底纹
 */
export const DotGridBackground: React.FC<{
  opacity?: number;
  dotSize?: number;
  spacing?: number;
}> = ({ opacity = 0.35, dotSize = 1.5, spacing = 40 }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F5F4EF",
        backgroundImage: `radial-gradient(circle, rgba(26,26,26,${opacity}) ${dotSize}px, transparent ${dotSize}px)`,
        backgroundSize: `${spacing}px ${spacing}px`,
      }}
    />
  );
};

/**
 * 柔和的渐变光晕背景层
 */
export const GradientOverlay: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* 左上柔光 */}
      <div
        style={{
          position: "absolute",
          top: "-10%",
          left: "-5%",
          width: "60%",
          height: "60%",
          background:
            "radial-gradient(ellipse at center, rgba(255,90,54,0.04) 0%, transparent 70%)",
        }}
      />
      {/* 右下柔光 */}
      <div
        style={{
          position: "absolute",
          bottom: "-10%",
          right: "-5%",
          width: "60%",
          height: "60%",
          background:
            "radial-gradient(ellipse at center, rgba(43,95,255,0.04) 0%, transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );
};
