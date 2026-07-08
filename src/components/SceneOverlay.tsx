import React, { useMemo } from "react";
import { useVideoConfig, interpolate, Easing, spring } from "remotion";
import type { Scene, WorkItem } from "../data/scenes";
import { getScenePhase } from "../data/scenes";
import { MockupFrame } from "./MockupFrame";
import { WorkLabel, LinkTag } from "./LinkTag";
import { CrossMark, DashedConnector, NumberLabel } from "./MGElements";
import { clamp } from "../utils/math3d";

// ============================================================
// SceneOverlay — 单个场景的内容叠加层
// 包含：标题 / 副标题 / Mockup 展示 / 作品名 / 链接
// ============================================================

interface SceneOverlayProps {
  scene: Scene;
  localFrame: number;
}

// 根据作品数和类型计算 Mockup 尺寸和位置
function getMockupLayout(
  works: WorkItem[],
  width: number,
  height: number
): {
  positions: { x: number; y: number }[];
  sizes: { w: number; h: number }[];
} {
  const centerY = height * 0.48;
  const cx = width / 2;
  const count = works.length;

  if (count === 1) {
    const w = works[0].mockupType === "phone" ? 260 : 540;
    const h = works[0].mockupType === "phone" ? 540 : 360;
    return {
      positions: [{ x: cx, y: centerY }],
      sizes: [{ w, h }],
    };
  }

  if (count === 2) {
    const isPhone = works.some((w) => w.mockupType === "phone");
    const w = isPhone ? 220 : 420;
    const h = isPhone ? 460 : 290;
    const gap = isPhone ? 340 : 520;
    return {
      positions: [
        { x: cx - gap / 2, y: centerY },
        { x: cx + gap / 2, y: centerY },
      ],
      sizes: [
        { w, h },
        { w, h },
      ],
    };
  }

  // 3 works
  const w = 360;
  const h = 240;
  const gap = 440;
  return {
    positions: [
      { x: cx - gap, y: centerY },
      { x: cx, y: centerY - 20 },
      { x: cx + gap, y: centerY },
    ],
    sizes: [
      { w, h },
      { w, h },
      { w, h },
    ],
  };
}

export const SceneOverlay: React.FC<SceneOverlayProps> = ({
  scene,
  localFrame,
}) => {
  const { width, height, fps } = useVideoConfig();
  const phase = getScenePhase(localFrame, scene.durationInFrames);
  const cx = width / 2;

  // 标题动画
  const titleEnter = spring({
    frame: localFrame - 5,
    fps,
    config: { damping: 200 },
    durationInFrames: 30,
  });
  const subtitleEnter = spring({
    frame: localFrame - 15,
    fps,
    config: { damping: 200 },
    durationInFrames: 30,
  });
  const taglineEnter = interpolate(localFrame, [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 整体淡出
  const fadeOut = interpolate(
    localFrame,
    [scene.durationInFrames - 25, scene.durationInFrames - 5],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const layout = useMemo(
    () => getMockupLayout(scene.works, width, height),
    [scene.works, width, height]
  );

  // 中心节点位置（Mockup 从此点分支延伸）
  const branchOrigin = { x: cx, y: height * 0.48 };

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        opacity: fadeOut,
        pointerEvents: "none",
      }}
    >
      {/* SVG 层：分支连接线 + 装饰 */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        {/* 分支连接线（从中心到各 Mockup） */}
        {layout.positions.map((pos, i) => {
          const lineProgress = interpolate(
            localFrame,
            [25 + i * 8, 45 + i * 8],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const midX = (branchOrigin.x + pos.x) / 2;
          const midY = (branchOrigin.y + pos.y) / 2 - 30;
          const endX = lerp(branchOrigin.x, pos.x, lineProgress);
          const endY = lerp(branchOrigin.y, pos.y, lineProgress);
          return (
            <g key={i}>
              <path
                d={`M ${branchOrigin.x} ${branchOrigin.y} Q ${midX} ${midY} ${endX} ${endY}`}
                fill="none"
                stroke={scene.accent}
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.25 * phase.visibility}
              />
              {/* 终点小圆 */}
              <circle
                cx={endX}
                cy={endY}
                r={3}
                fill={scene.accent}
                opacity={0.4 * lineProgress}
              />
            </g>
          );
        })}

        {/* 顶部分隔线 */}
        <line
          x1={width * 0.15}
          y1={210}
          x2={width * 0.85}
          y2={210}
          stroke="#1A1A1A"
          strokeWidth={0.5}
          opacity={0.1 * phase.visibility}
        />
        {/* 底部分隔线 */}
        <line
          x1={width * 0.15}
          y1={height - 110}
          x2={width * 0.85}
          y2={height - 110}
          stroke="#1A1A1A"
          strokeWidth={0.5}
          opacity={0.1 * phase.visibility}
        />
      </svg>

      {/* 场景编号（左上） */}
      <div
        style={{
          position: "absolute",
          top: 80,
          left: 60,
          opacity: phase.visibility * 0.6,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 48,
            fontWeight: 700,
            color: scene.accent,
            lineHeight: 1,
          }}
        >
          {String(scene.id).padStart(2, "0")}
        </span>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: "rgba(26,26,26,0.3)",
            letterSpacing: "0.1em",
          }}
        >
          / 06
        </span>
      </div>

      {/* 场景标题 */}
      <div
        style={{
          position: "absolute",
          top: 85,
          left: "50%",
          transform: `translateX(-50%) translateY(${interpolate(titleEnter, [0, 1], [20, 0])}px)`,
          opacity: titleEnter,
          textAlign: "center",
        }}
      >
        <h1
          style={{
            fontFamily: "'Space Grotesk', 'Noto Sans SC', sans-serif",
            fontSize: 52,
            fontWeight: 700,
            color: "#1A1A1A",
            letterSpacing: "-0.02em",
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          {scene.title}
        </h1>
      </div>

      {/* 副标题 */}
      <div
        style={{
          position: "absolute",
          top: 155,
          left: "50%",
          transform: `translateX(-50%) translateY(${interpolate(subtitleEnter, [0, 1], [15, 0])}px)`,
          opacity: subtitleEnter,
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "'Inter', 'Noto Sans SC', sans-serif",
            fontSize: 20,
            fontWeight: 400,
            color: "rgba(26,26,26,0.6)",
            margin: 0,
            letterSpacing: "0.02em",
          }}
        >
          {scene.subtitle}
        </p>
      </div>

      {/* Tagline（英文小字） */}
      {scene.tagline && (
        <div
          style={{
            position: "absolute",
            top: 188,
            left: "50%",
            transform: `translateX(-50%)`,
            opacity: taglineEnter * 0.4,
          }}
        >
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: "rgba(26,26,26,0.35)",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
            }}
          >
            {scene.tagline}
          </span>
        </div>
      )}

      {/* Mockup 展示区 */}
      {scene.works.map((work, i) => {
        const pos = layout.positions[i];
        const size = layout.sizes[i];
        const enterStart = 30 + i * 8;
        const enterProgress = spring({
          frame: localFrame - enterStart,
          fps,
          config: { damping: 180 },
          durationInFrames: 35,
        });

        // 视频播放时序：mockup 入场后 5 帧开始播放，场景结束前 15 帧停止
        const videoStartFrame = scene.startFrame + enterStart + 5;
        const videoDuration = Math.max(
          30,
          scene.durationInFrames - enterStart - 5 - 15
        );

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: pos.x - size.w / 2,
              top: pos.y - size.h / 2,
              width: size.w,
              height: size.h,
            }}
          >
            <MockupFrame
              type={work.mockupType}
              width={size.w}
              height={size.h}
              workName={work.name}
              placeholderColors={work.placeholderColors}
              accent={scene.accent}
              videoPath={work.videoPath}
              posterPath={work.posterPath}
              enterProgress={enterProgress}
              videoStartFrame={videoStartFrame}
              videoDuration={videoDuration}
            />
          </div>
        );
      })}

      {/* 作品名 + 链接 */}
      {scene.works.map((work, i) => {
        const pos = layout.positions[i];
        const size = layout.sizes[i];
        const labelY = pos.y + size.h / 2 + 20;
        const labelDelay = 50 + i * 8;
        const labelVisible = interpolate(
          localFrame,
          [labelDelay, labelDelay + 20],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        return (
          <div
            key={`label-${i}`}
            style={{
              position: "absolute",
              left: pos.x,
              top: labelY,
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              width: size.w + 40,
            }}
          >
            <WorkLabel name={work.name} visible={labelVisible} accent={scene.accent} />
            <LinkTag link={work.link} visible={labelVisible} accent={scene.accent} />
          </div>
        );
      })}

      {/* 底部进度条 */}
      <div
        style={{
          position: "absolute",
          bottom: 50,
          left: "50%",
          transform: "translateX(-50%)",
          opacity: phase.visibility * 0.5,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: i === scene.id - 1 ? 32 : 12,
              height: 3,
              borderRadius: 2,
              background:
                i === scene.id - 1
                  ? scene.accent
                  : "rgba(26,26,26,0.15)",
              transition: "width 0.3s",
            }}
          />
        ))}
      </div>

      {/* 装饰十字标记 */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      >
        <CrossMark x={60} y={height - 80} size={10} opacity={phase.visibility * 0.3} />
        <CrossMark x={width - 60} y={80} size={10} opacity={phase.visibility * 0.3} />
        <CrossMark x={width - 60} y={height - 80} size={10} opacity={phase.visibility * 0.3} />
      </svg>
    </div>
  );
};

// 简单线性插值（内联使用）
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
