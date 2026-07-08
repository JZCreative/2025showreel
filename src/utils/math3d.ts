// ============================================================
// 3D Math Utilities — 球面坐标 / 旋转 / 透视投影
// ============================================================

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  z: number; // 原始 z（旋转后），用于深度排序
  visible: boolean;
}

/**
 * 使用 Fibonacci 球面分布生成均匀分布的点
 */
export function generateFibonacciSphere(
  count: number,
  radius: number
): Point3D[] {
  const points: Point3D[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const angleIncrement = Math.PI * 2 * goldenRatio;

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const inclination = Math.acos(1 - 2 * t);
    const azimuth = angleIncrement * i;

    points.push({
      x: radius * Math.sin(inclination) * Math.cos(azimuth),
      y: radius * Math.sin(inclination) * Math.sin(azimuth),
      z: radius * Math.cos(inclination),
    });
  }
  return points;
}

/** 绕 Y 轴旋转 */
export function rotateY(p: Point3D, angle: number): Point3D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos + p.z * sin,
    y: p.y,
    z: -p.x * sin + p.z * cos,
  };
}

/** 绕 X 轴旋转 */
export function rotateX(p: Point3D, angle: number): Point3D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x,
    y: p.y * cos - p.z * sin,
    z: p.y * sin + p.z * cos,
  };
}

/** 旋转一个点：先 Y 后 X */
export function rotatePoint(p: Point3D, rotY: number, rotX: number): Point3D {
  return rotateX(rotateY(p, rotY), rotX);
}

/**
 * 透视投影：将 3D 点投影到 2D 屏幕
 * z 越小（越靠近相机）scale 越大
 */
export function project(
  p: Point3D,
  centerX: number,
  centerY: number,
  fov: number,
  viewerDistance: number
): ProjectedPoint {
  const z = p.z + viewerDistance;
  if (z <= 0.1) {
    return { x: 0, y: 0, scale: 0, z: p.z, visible: false };
  }
  const scale = fov / z;
  return {
    x: centerX + p.x * scale,
    y: centerY + p.y * scale,
    scale,
    z: p.z,
    visible: true,
  };
}

/**
 * 计算将球面上某点旋转到正面（z 最小 / 朝向相机）所需的旋转角度
 * 返回 { rotY, rotX }
 */
export function rotationToFaceCamera(point: Point3D): {
  rotY: number;
  rotX: number;
} {
  const { x, y, z } = point;
  // 绕 Y 轴：使 x' = 0, z' = -sqrt(x²+z²)
  const rotY = Math.atan2(x, -z);
  // 旋转后的 z'
  const zAfterY = -Math.sqrt(x * x + z * z);
  // 绕 X 轴：使 y' = 0, z'' = -R
  const rotX = Math.atan2(-y, -zAfterY);
  return { rotY, rotX };
}

/**
 * 计算两点间距离
 */
export function distance3D(a: Point3D, b: Point3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * 线性插值
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * 角度插值（处理 -π ~ π 环绕）
 */
export function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

/** 缓动函数 */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeOutElastic(t: number): number {
  const c4 = (2 * Math.PI) / 3;
  return t === 0
    ? 0
    : t === 1
      ? 1
      : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}
