import React from "react";
import { interpolate, Easing } from "remotion";

// ============================================================
// MG 装饰元素 — 十字标记 / 圆环 / 角标 / 引导线
// ============================================================

/** 小十字标记 */
export const CrossMark: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  opacity?: number;
  rotation?: number;
}> = ({
  x,
  y,
  size = 12,
  color = "#1A1A1A",
  opacity = 0.4,
  rotation = 0,
}) => {
  return (
    <g transform={`translate(${x},${y}) rotate(${rotation})`} opacity={opacity}>
      <line
        x1={-size / 2}
        y1={0}
        x2={size / 2}
        y2={0}
        stroke={color}
        strokeWidth={1}
        strokeLinecap="round"
      />
      <line
        x1={0}
        y1={-size / 2}
        x2={0}
        y2={size / 2}
        stroke={color}
        strokeWidth={1}
        strokeLinecap="round"
      />
    </g>
  );
};

/** 圆环标记 */
export const RingMark: React.FC<{
  x: number;
  y: number;
  radius?: number;
  color?: string;
  opacity?: number;
  strokeWidth?: number;
  dashed?: boolean;
}> = ({
  x,
  y,
  radius = 20,
  color = "#1A1A1A",
  opacity = 0.3,
  strokeWidth = 1,
  dashed = false,
}) => {
  return (
    <circle
      cx={x}
      cy={y}
      r={radius}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      opacity={opacity}
      strokeDasharray={dashed ? "4 4" : undefined}
    />
  );
};

/** 角标装饰（四角L形线条） */
export const CornerMarks: React.FC<{
  width: number;
  height: number;
  inset?: number;
  color?: string;
  opacity?: number;
}> = ({ width, height, inset = 0, color = "#1A1A1A", opacity = 0.25 }) => {
  const len = 24;
  const positions = [
    { x: inset, y: inset, dx: 1, dy: 1 },
    { x: width - inset, y: inset, dx: -1, dy: 1 },
    { x: inset, y: height - inset, dx: 1, dy: -1 },
    { x: width - inset, y: height - inset, dx: -1, dy: -1 },
  ];
  return (
    <g opacity={opacity}>
      {positions.map((p, i) => (
        <g key={i} transform={`translate(${p.x},${p.y})`}>
          <line
            x1={0}
            y1={0}
            x2={len * p.dx}
            y2={0}
            stroke={color}
            strokeWidth={1.5}
          />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={len * p.dy}
            stroke={color}
            strokeWidth={1.5}
          />
        </g>
      ))}
    </g>
  );
};

/** 装饰性虚线连接 */
export const DashedConnector: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  opacity?: number;
  dashPattern?: string;
}> = ({
  x1,
  y1,
  x2,
  y2,
  color = "#1A1A1A",
  opacity = 0.2,
  dashPattern = "3 5",
}) => {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={1}
      strokeDasharray={dashPattern}
      opacity={opacity}
    />
  );
};

/** 脉冲圆环动画（用于节点高亮） */
export const PulseRing: React.FC<{
  x: number;
  y: number;
  frame: number;
  startFrame: number;
  color: string;
  maxRadius?: number;
}> = ({ x, y, frame, startFrame, color, maxRadius = 60 }) => {
  const cycle = ((frame - startFrame) % 60) / 60;
  const radius = interpolate(cycle, [0, 1], [10, maxRadius], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(cycle, [0, 1], [0.6, 0], {
    extrapolateRight: "clamp",
  });
  return (
    <circle
      cx={x}
      cy={y}
      r={radius}
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      opacity={opacity}
    />
  );
};

/** 编号标签 */
export const NumberLabel: React.FC<{
  x: number;
  y: number;
  number: string;
  color?: string;
}> = ({ x, y, number, color = "#1A1A1A" }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cx={0} cy={0} r={14} fill="none" stroke={color} strokeWidth={1} opacity={0.4} />
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11}
        fontFamily="'JetBrains Mono', monospace"
        fill={color}
        opacity={0.6}
      >
        {number}
      </text>
    </g>
  );
};
