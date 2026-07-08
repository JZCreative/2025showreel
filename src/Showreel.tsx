import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

import { DotGridBackground, GradientOverlay } from "./components/DotGridBackground";
import { ParticleSphere } from "./components/ParticleSphere";
import { SceneOverlay } from "./components/SceneOverlay";
import { StudioLogo, IntroTitle } from "./components/Logo";
import { SCENES, INTRO_FRAMES, OUTRO_FRAMES, TOTAL_FRAMES } from "./data/scenes";

// 加载字体（指定权重减少网络请求）
const { fontFamily: fontDisplay } = loadFont("normal", {
  weights: ["400", "700"],
});
const { fontFamily: fontBody } = loadInter("normal", {
  weights: ["400", "500", "600"],
});
const { fontFamily: fontMono } = loadMono("normal", {
  weights: ["400"],
});

// ============================================================
// Showreel — 主合成组合
// ============================================================

export const Showreel: React.FC = () => {
  const frame = useCurrentFrame();

  // 计算当前活跃场景
  const activeSceneIndex = SCENES.findIndex(
    (s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames
  );
  const activeScene = activeSceneIndex >= 0 ? SCENES[activeSceneIndex] : null;

  // 各阶段可见性
  const introVisible = frame < INTRO_FRAMES;
  const outroVisible = frame >= TOTAL_FRAMES - OUTRO_FRAMES;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F5F4EF",
        fontFamily: `${fontBody}, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif`,
        overflow: "hidden",
      }}
    >
      {/* 字体预加载（隐藏） */}
      <div
        style={{
          position: "absolute",
          opacity: 0,
          pointerEvents: "none",
          fontFamily: fontDisplay,
        }}
      >
        Display
      </div>
      <div
        style={{
          position: "absolute",
          opacity: 0,
          pointerEvents: "none",
          fontFamily: fontMono,
        }}
      >
        Mono
      </div>

      {/* 背景层 */}
      <DotGridBackground opacity={0.3} dotSize={1.2} spacing={36} />
      <GradientOverlay />

      {/* 粒子球体（始终渲染） */}
      <ParticleSphere globalFrame={frame} />

      {/* 开场标题 */}
      {introVisible && <IntroTitle frame={frame} />}

      {/* 场景叠加层 */}
      {activeScene && (
        <SceneOverlay
          scene={activeScene}
          localFrame={frame - activeScene.startFrame}
        />
      )}

      {/* 场景间的快速过渡闪白 */}
      <TransitionFlash frame={frame} />

      {/* 工作室 Logo（常驻 + 收尾） */}
      <StudioLogo frame={frame} />

      {/* 底部水印 */}
      {!introVisible && !outroVisible && (
        <div
          style={{
            position: "absolute",
            bottom: 24,
            right: 48,
            fontFamily: fontMono,
            fontSize: 10,
            color: "rgba(26,26,26,0.25)",
            letterSpacing: "0.1em",
          }}
        >
          JZ CREATIVE STUDIO · 2025
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---- 场景过渡闪光效果 ----

const TransitionFlash: React.FC<{ frame: number }> = ({ frame }) => {
  // 每个场景开始时的短暂闪光
  const flashes = SCENES.map((s) => {
    const flashFrame = frame - s.startFrame;
    if (flashFrame < 0 || flashFrame > 15) return 0;
    return interpolate(flashFrame, [0, 3, 15], [0, 0.08, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  });

  const maxFlash = Math.max(...flashes);
  if (maxFlash <= 0) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "white",
        opacity: maxFlash,
      }}
    />
  );
};
