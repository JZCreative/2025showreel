import React, { useMemo } from "react";
import { useVideoConfig, interpolate, Easing } from "remotion";
import {
  generateFibonacciSphere,
  rotatePoint,
  project,
  rotationToFaceCamera,
  distance3D,
  lerp,
  lerpAngle,
  easeInOutCubic,
  easeOutCubic,
  clamp,
  type Point3D,
  type ProjectedPoint,
} from "../utils/math3d";
import {
  SCENES,
  INTRO_FRAMES,
  OUTRO_FRAMES,
  TOTAL_FRAMES,
  getActiveScene,
  FPS,
} from "../data/scenes";
import { PulseRing } from "./MGElements";

// ============================================================
// ParticleSphere — 3D 粒子球体
// 基于 Fibonacci 球面分布 + 透视投影 + SVG 渲染
// ============================================================

const PARTICLE_COUNT = 220;
const SPHERE_RADIUS = 300;
const FOV = 650;
const VIEWER_DISTANCE = 750;
const CONNECTION_THRESHOLD = SPHERE_RADIUS * 0.24;

// 6 个节点的 Fibonacci 索引（均匀分布在球面上）
const NODE_INDICES = [16, 49, 83, 116, 150, 184];

// 场景主题色
const SCENE_COLORS = SCENES.map((s) => s.accent);

interface SphereRotation {
  rotY: number;
  rotX: number;
  zoom: number;
  opacity: number;
}

/** 计算当前帧的球体旋转状态 */
function computeSphereState(globalFrame: number): SphereRotation {
  // ---- Intro：球体凝聚成形 ----
  if (globalFrame < INTRO_FRAMES) {
    const formProgress = easeOutCubic(
      interpolate(globalFrame, [0, 100], [0, 1], { extrapolateRight: "clamp" })
    );
    const rotY = globalFrame * 0.008;
    return {
      rotY,
      rotX: 0.2,
      zoom: lerp(0.3, 1, formProgress),
      opacity: lerp(0, 1, formProgress),
    };
  }

  // ---- Outro：球体散开 ----
  if (globalFrame >= TOTAL_FRAMES - OUTRO_FRAMES) {
    const outroLocal = globalFrame - (TOTAL_FRAMES - OUTRO_FRAMES);
    const disperseProgress = easeOutCubic(
      interpolate(outroLocal, [30, OUTRO_FRAMES], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );
    return {
      rotY: globalFrame * 0.005,
      rotX: 0.1,
      zoom: lerp(1, 0.6, disperseProgress),
      opacity: lerp(0.5, 0, disperseProgress),
    };
  }

  // ---- Scene 阶段 ----
  const active = getActiveScene(globalFrame);
  if (!active) {
    return { rotY: globalFrame * 0.005, rotX: 0, zoom: 1, opacity: 0.5 };
  }

  const { scene, localFrame } = active;
  const TRANSITION_IN = 30;
  const TRANSITION_OUT = 30;
  const holdDuration = scene.durationInFrames - TRANSITION_IN - TRANSITION_OUT;

  // 目标旋转
  const nodeIdx = scene.nodeIndex;
  // 获取节点在球面上的位置
  const spherePts = generateFibonacciSphere(PARTICLE_COUNT, SPHERE_RADIUS);
  const nodePoint = spherePts[NODE_INDICES[nodeIdx]];
  const target = rotationToFaceCamera(nodePoint);

  // 上一场景的旋转（用于过渡）
  const prevSceneIdx = scene.id - 2; // scene.id is 1-based, nodeIndex is 0-based
  let prevTarget: { rotY: number; rotX: number };
  if (prevSceneIdx >= 0 && prevSceneIdx < NODE_INDICES.length) {
    const prevNode = spherePts[NODE_INDICES[prevSceneIdx]];
    prevTarget = rotationToFaceCamera(prevNode);
  } else {
    // 从 intro 的自由旋转过渡
    prevTarget = { rotY: globalFrame * 0.008, rotX: 0.2 };
  }

  // 过渡进度
  const transProgress = easeInOutCubic(
    clamp(localFrame / TRANSITION_IN, 0, 1)
  );

  // 过渡出：开始向下一节点旋转（但主要是缩小+淡出）
  const outProgress = easeInOutCubic(
    clamp((scene.durationInFrames - localFrame) / TRANSITION_OUT, 0, 1)
  );

  // 小幅漂移（hold 阶段保持活力）
  const driftY =
    localFrame > TRANSITION_IN && localFrame < scene.durationInFrames - TRANSITION_OUT
      ? Math.sin(localFrame * 0.03) * 0.04
      : 0;
  const driftX =
    localFrame > TRANSITION_IN && localFrame < scene.durationInFrames - TRANSITION_OUT
      ? Math.sin(localFrame * 0.025) * 0.02
      : 0;

  const rotY = lerpAngle(prevTarget.rotY, target.rotY, transProgress) + driftY;
  const rotX = lerp(target.rotX, target.rotX, transProgress) + driftX;

  // 缩放：过渡时放大（镜头推进）
  const zoomIn = lerp(1.0, 1.35, transProgress * outProgress);
  // 球体透明度降低让前景内容可读
  const opacity = lerp(0.55, 0.25, transProgress * outProgress);

  return { rotY, rotX, zoom: zoomIn, opacity };
}

export const ParticleSphere: React.FC<{
  globalFrame: number;
}> = ({ globalFrame }) => {
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2;

  // 预计算球面点
  const spherePoints = useMemo(
    () => generateFibonacciSphere(PARTICLE_COUNT, SPHERE_RADIUS),
    []
  );

  // 预计算节点位置
  const nodePoints = useMemo(
    () => NODE_INDICES.map((i) => spherePoints[i]),
    [spherePoints]
  );

  // 预计算连接线
  const connections = useMemo(() => {
    const conns: [number, number][] = [];
    for (let i = 0; i < spherePoints.length; i++) {
      if (NODE_INDICES.includes(i)) continue;
      // 每个点连接最近的 2-3 个邻居
      const dists: { j: number; d: number }[] = [];
      for (let j = 0; j < spherePoints.length; j++) {
        if (i === j) continue;
        const d = distance3D(spherePoints[i], spherePoints[j]);
        if (d < CONNECTION_THRESHOLD) {
          dists.push({ j, d });
        }
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(2, dists.length); k++) {
        const j = dists[k].j;
        if (j > i && !NODE_INDICES.includes(j)) {
          conns.push([i, j]);
        }
      }
    }
    return conns;
  }, [spherePoints]);

  // 预计算 intro 散射偏移
  const scatterOffsets = useMemo(
    () =>
      spherePoints.map(() => {
        const angle = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.5) * Math.PI;
        const dist = 400 + Math.random() * 300;
        return {
          x: Math.cos(angle) * Math.cos(elev) * dist,
          y: Math.sin(elev) * dist,
          z: Math.sin(angle) * Math.cos(elev) * dist,
        };
      }),
    [spherePoints]
  );

  // 当前旋转状态
  const state = computeSphereState(globalFrame);

  // Intro 散射进度
  const introScatter = globalFrame < INTRO_FRAMES
    ? 1 - easeOutCubic(interpolate(globalFrame, [0, 100], [0, 1], { extrapolateRight: "clamp" }))
    : 0;

  // Outro 散射进度
  const outroScatter = globalFrame >= TOTAL_FRAMES - OUTRO_FRAMES
    ? easeOutCubic(interpolate(globalFrame - (TOTAL_FRAMES - OUTRO_FRAMES), [30, OUTRO_FRAMES], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }))
    : 0;

  const scatterAmount = Math.max(introScatter, outroScatter);

  // 旋转 + 投影所有点
  const projected: (ProjectedPoint & { originalIndex: number })[] = useMemo(() => {
    return spherePoints.map((p, i) => {
      // 应用散射偏移
      const offset = scatterOffsets[i];
      const scattered: Point3D = {
        x: p.x + offset.x * scatterAmount,
        y: p.y + offset.y * scatterAmount,
        z: p.z + offset.z * scatterAmount,
      };
      const rotated = rotatePoint(scattered, state.rotY, state.rotX);
      const proj = project(rotated, cx, cy, FOV, VIEWER_DISTANCE);
      return { ...proj, originalIndex: i };
    });
  }, [spherePoints, scatterOffsets, scatterAmount, state.rotY, state.rotX, cx, cy]);

  // 深度排序（远的先画）
  const sortedProjected = useMemo(
    () => [...projected].sort((a, b) => b.z - a.z),
    [projected]
  );

  // 节点投影
  const nodeProjected = useMemo(
    () =>
      NODE_INDICES.map((ni) => {
        const p = spherePoints[ni];
        const offset = scatterOffsets[ni];
        const scattered: Point3D = {
          x: p.x + offset.x * scatterAmount,
          y: p.y + offset.y * scatterAmount,
          z: p.z + offset.z * scatterAmount,
        };
        const rotated = rotatePoint(scattered, state.rotY, state.rotX);
        return {
          ...project(rotated, cx, cy, FOV, VIEWER_DISTANCE),
          nodeIndex: NODE_INDICES.indexOf(ni),
        };
      }),
    [spherePoints, scatterOffsets, scatterAmount, state.rotY, state.rotX, cx, cy]
  );

  // 当前活跃节点
  const activeInfo = getActiveScene(globalFrame);
  const activeNodeIndex = activeInfo?.scene.nodeIndex ?? -1;

  // 节点脉冲动画
  const nodePulse = (nodeIdx: number) => {
    if (nodeIdx !== activeNodeIndex || !activeInfo) return 1;
    const { localFrame } = activeInfo;
    return 1 + Math.sin(localFrame * 0.1) * 0.1;
  };

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        opacity: state.opacity,
        transform: `scale(${state.zoom})`,
        transformOrigin: `${cx}px ${cy}px`,
      }}
    >
      <defs>
        {/* 球体中心光晕 */}
        <radialGradient id="sphereGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
          <stop offset="60%" stopColor="rgba(255,255,255,0.05)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      {/* 中心光晕 */}
      <circle cx={cx} cy={cy} r={SPHERE_RADIUS * 1.3} fill="url(#sphereGlow)" />

      {/* 连接线 */}
      <g>
        {connections.map(([i, j], idx) => {
          const p1 = projected[i];
          const p2 = projected[j];
          if (!p1.visible || !p2.visible) return null;
          const avgZ = (p1.z + p2.z) / 2;
          const depthFactor = clamp(
            interpolate(avgZ, [-SPHERE_RADIUS, SPHERE_RADIUS], [1, 0.15], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            0.1,
            1
          );
          return (
            <line
              key={idx}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#1A1A1A"
              strokeWidth={0.5}
              opacity={depthFactor * 0.15}
            />
          );
        })}
      </g>

      {/* 粒子点 */}
      <g>
        {sortedProjected.map((p, idx) => {
          if (!p.visible) return null;
          if (NODE_INDICES.includes(p.originalIndex)) return null; // 节点单独渲染
          const depthFactor = clamp(
            interpolate(p.z, [-SPHERE_RADIUS, SPHERE_RADIUS], [1, 0.2], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            0.15,
            1
          );
          const radius = p.scale * 2 * depthFactor;
          return (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={Math.max(0.5, radius)}
              fill="#1A1A1A"
              opacity={depthFactor * 0.5}
            />
          );
        })}
      </g>

      {/* 节点（大粒子 + 脉冲环） */}
      <g>
        {nodeProjected.map((np, idx) => {
          if (!np.visible) return null;
          const color = SCENE_COLORS[idx];
          const isActive = idx === activeNodeIndex;
          const pulse = nodePulse(idx);
          const baseRadius = isActive ? 14 * pulse : 7;
          const ringRadius = baseRadius + 6;
          const depthFactor = clamp(
            interpolate(np.z, [-SPHERE_RADIUS, SPHERE_RADIUS], [1, 0.3], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            0.25,
            1
          );

          return (
            <g key={idx} opacity={depthFactor}>
              {/* 外环 */}
              <circle
                cx={np.x}
                cy={np.y}
                r={ringRadius}
                fill="none"
                stroke={color}
                strokeWidth={1.5}
                opacity={isActive ? 0.6 : 0.3}
              />
              {/* 脉冲环（仅活跃节点） */}
              {isActive && activeInfo && (
                <PulseRing
                  x={np.x}
                  y={np.y}
                  frame={globalFrame}
                  startFrame={activeInfo.scene.startFrame}
                  color={color}
                  maxRadius={80}
                />
              )}
              {/* 实心节点 */}
              <circle
                cx={np.x}
                cy={np.y}
                r={baseRadius}
                fill={color}
                opacity={isActive ? 1 : 0.7}
              />
              {/* 中心高光 */}
              <circle
                cx={np.x - baseRadius * 0.25}
                cy={np.y - baseRadius * 0.25}
                r={baseRadius * 0.3}
                fill="white"
                opacity={0.4}
              />
              {/* 节点编号 */}
              <text
                x={np.x}
                y={np.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isActive ? 10 : 8}
                fontFamily="'JetBrains Mono', monospace"
                fill="white"
                fontWeight={600}
              >
                {String(idx + 1).padStart(2, "0")}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};
