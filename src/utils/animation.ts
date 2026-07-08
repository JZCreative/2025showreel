// ============================================================
// Animation Helpers — 帧动画辅助函数
// ============================================================

import { interpolate, spring, Easing } from "remotion";

/** 从帧数创建 spring 驱动的 0→1 进度 */
export function frameProgress(
  frame: number,
  fps: number,
  startFrame: number,
  duration: number,
  config?: Parameters<typeof spring>[0]["config"]
): number {
  return spring({
    frame: frame - startFrame,
    fps,
    durationInFrames: duration,
    config: config ?? { damping: 200 },
  });
}

/** 帧区间线性插值（带缓动） */
export function frameInterpolate(
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easing?: (t: number) => number
): number {
  return interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easing ?? Easing.linear,
  });
}

/** 0→1 的淡入进度（从 startFrame 开始，持续 fadeFrames 帧） */
export function fadeIn(
  frame: number,
  startFrame: number,
  fadeFrames: number
): number {
  return interpolate(
    frame,
    [startFrame, startFrame + fadeFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
}

/** 1→0 的淡出进度（到 endFrame 结束，持续 fadeFrames 帧） */
export function fadeOut(
  frame: number,
  endFrame: number,
  fadeFrames: number
): number {
  return interpolate(
    frame,
    [endFrame - fadeFrames, endFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
}

/** 组合淡入淡出（在 [start, end] 区间内可见，前后各 fadeFrames 帧过渡） */
export function fadeInOut(
  frame: number,
  start: number,
  end: number,
  fadeFrames: number
): number {
  return Math.min(
    fadeIn(frame, start, fadeFrames),
    fadeOut(frame, end, fadeFrames)
  );
}

/** 从下往上滑入的 Y 偏移量 */
export function slideUpOffset(
  frame: number,
  startFrame: number,
  distance: number,
  fadeFrames: number
): number {
  return interpolate(
    frame,
    [startFrame, startFrame + fadeFrames],
    [distance, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
}

/** 延迟序列：为列表项生成错开的起始帧 */
export function stagger(
  baseFrame: number,
  index: number,
  staggerFrames: number
): number {
  return baseFrame + index * staggerFrames;
}
