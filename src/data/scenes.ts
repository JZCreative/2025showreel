// ============================================================
// JZ Creative Studio 2025 Showreel — Scene Data
// ============================================================

export const FPS = 30;
export const INTRO_FRAMES = 150; // 5s — 粒子球体凝聚成形
export const OUTRO_FRAMES = 150; // 5s — 球体散开 + Logo 收尾

export type MockupType = "browser" | "phone" | "video" | "card";

export interface WorkItem {
  name: string;
  link?: string;
  mockupType: MockupType;
  /** public/works/ 下的视频文件名 */
  videoPath?: string;
  /** public/works/ 下的截图文件名（poster） */
  posterPath?: string;
  /** 占位渐变色 */
  placeholderColors: [string, string];
}

export interface Scene {
  id: number;
  /** 场景大标题 */
  title: string;
  /** 副标题 / 环绕文案 */
  subtitle: string;
  /** 附加文案（可选，展示在标题下方） */
  tagline?: string;
  works: WorkItem[];
  /** 本场景持续帧数 */
  durationInFrames: number;
  /** 全局起始帧（由 calculateTimeline 自动填充） */
  startFrame: number;
  /** 主题色 */
  accent: string;
  /** 球体上对应节点的球坐标（Fibonacci index） */
  nodeIndex: number;
}

// ---- 场景定义 ----

const SCENE_DEFS: Omit<Scene, "startFrame">[] = [
  {
    id: 1,
    title: "SVG 交互设计",
    subtitle: "顶尖品牌动效交付",
    tagline: "Interactive SVG · Brand Motion",
    durationInFrames: 270,
    accent: "#FF5A36",
    nodeIndex: 0,
    works: [
      {
        name: "Bananain 蕉内",
        link: "https://mp.weixin.qq.com/s/3vlu0EZ6mC2Ln_pFdi3pfQ",
        mockupType: "browser",
        videoPath: "works/s1w1.mov",
        posterPath: "works/s1w1.jpg",
        placeholderColors: ["#FFE8DC", "#FF5A36"],
      },
      {
        name: "香奈儿尊享香水与美容品",
        link: "https://mp.weixin.qq.com/s/IdEIHN-gr40QSXpCAi0oCQ",
        mockupType: "browser",
        videoPath: "works/s1w2.mov",
        posterPath: "works/s1w2.jpg",
        placeholderColors: ["#F0E6D3", "#8B7355"],
      },
      {
        name: "heytea 喜茶",
        link: "https://mp.weixin.qq.com/s/6L7XJFB7ulbNuk1nHHlYgg",
        mockupType: "browser",
        videoPath: "works/s1w3.mov",
        posterPath: "works/s1w3.jpg",
        placeholderColors: ["#E8F5E1", "#5A9E3F"],
      },
    ],
  },
  {
    id: 2,
    title: "H5 互动页面",
    subtitle: "游戏性创意传播 · 从时政到商业时刻领先",
    tagline: "Creative H5 · Viral Campaign",
    durationInFrames: 240,
    accent: "#2B5FFF",
    nodeIndex: 1,
    works: [
      {
        name: "中国新闻网 · 创意H5",
        link: "https://m.creatby.com/v2/manage/book/chinanews_lsqs20/",
        mockupType: "phone",
        videoPath: "works/s2w1.mov",
        posterPath: "works/s2w1.jpg",
        placeholderColors: ["#E0E8FF", "#2B5FFF"],
      },
      {
        name: "互动叙事H5作品",
        link: "https://m.creatby.com/v2/manage/book/vn2j0h/",
        mockupType: "phone",
        videoPath: "works/s2w2.mov",
        posterPath: "works/s2w2.png",
        placeholderColors: ["#E8E0FF", "#6B3FFF"],
      },
    ],
  },
  {
    id: 3,
    title: "VIBE CODING",
    subtitle: "AI 编程互动页面设计",
    tagline: "Vibe Coding · Interactive Dev",
    durationInFrames: 210,
    accent: "#00B884",
    nodeIndex: 2,
    works: [
      {
        name: "在线技能五子棋",
        link: "https://app-6ks7tldex341.appmiaoda.com/",
        mockupType: "browser",
        videoPath: "works/s3w1.mp4",
        posterPath: "works/s3w1.png",
        placeholderColors: ["#DFFAEC", "#00B884"],
      },
    ],
  },
  {
    id: 4,
    title: "AIGC 创意设计",
    subtitle: "基于 AI 的视觉创意交付",
    tagline: "AIGC · Visual Innovation",
    durationInFrames: 285,
    accent: "#9B3FFF",
    nodeIndex: 3,
    works: [
      {
        name: "AI 数据可视化",
        link: "https://mp.weixin.qq.com/s/apA53h08DgLU1EoclK_uHw",
        mockupType: "video",
        videoPath: "works/s4w1.mov",
        posterPath: "works/s4w1.jpg",
        placeholderColors: ["#F0E0FF", "#9B3FFF"],
      },
      {
        name: "ChatGPT 航天科普动画",
        link: "https://mp.weixin.qq.com/s/DSwWZi08PQHLQ0nPAiWmYA",
        mockupType: "video",
        videoPath: "works/s4w2.mov",
        posterPath: "works/s4w2.jpg",
        placeholderColors: ["#E0F0FF", "#3F7FFF"],
      },
      {
        name: "政务互动漫画设计",
        mockupType: "card",
        videoPath: "works/s4w3.mov",
        posterPath: "works/s4w3.jpg",
        placeholderColors: ["#FFF3E0", "#FF8C3F"],
      },
    ],
  },
  {
    id: 5,
    title: "AI 创新方法论",
    subtitle: "引领行业技术潮流",
    tagline: "AI Methodology · Trend Leading",
    durationInFrames: 285,
    accent: "#FF3F7F",
    nodeIndex: 4,
    works: [
      {
        name: "AI 编程式快闪",
        link: "https://mp.weixin.qq.com/s/ixcYIRMRv4KsCcEPySbO7g",
        mockupType: "video",
        videoPath: "works/s5w1.mov",
        posterPath: "works/s5w1.jpg",
        placeholderColors: ["#FFE0EC", "#FF3F7F"],
      },
      {
        name: "AI 音乐 Remix 合成设计",
        link: "https://mp.weixin.qq.com/s/2I-VP9KHlLwXzzHgDO2quw",
        mockupType: "video",
        videoPath: "works/s5w2.mov",
        posterPath: "works/s5w2.jpg",
        placeholderColors: ["#E0FFEC", "#3FFF7F"],
      },
      {
        name: "AI 视觉与 SVG 融合工作流",
        link: "https://mp.weixin.qq.com/s/_w81KF7IkqBQjVD9EaLHzA",
        mockupType: "browser",
        videoPath: "works/s5w3.mp4",
        posterPath: "works/s5w3.png",
        placeholderColors: ["#E8E0FF", "#7F3FFF"],
      },
    ],
  },
  {
    id: 6,
    title: "复旦百廿 · 母校礼赞",
    subtitle: "回馈母校，共庆复旦大学 120 周年",
    tagline: "Fudan University · 120th Anniversary",
    durationInFrames: 210,
    accent: "#0E4D92",
    nodeIndex: 5,
    works: [
      {
        name: "复旦大学 120 周年专题",
        link: "https://mp.weixin.qq.com/s/WfDIxNZFxa8M5GtiGJ22Kw",
        mockupType: "browser",
        videoPath: "works/s6w1.mov",
        posterPath: "works/s6w1.jpg",
        placeholderColors: ["#E0EDFF", "#0E4D92"],
      },
    ],
  },
];

// ---- 时间轴计算 ----

function calculateTimeline(): Scene[] {
  let cursor = INTRO_FRAMES;
  return SCENE_DEFS.map((def) => {
    const scene: Scene = { ...def, startFrame: cursor };
    cursor += def.durationInFrames;
    return scene;
  });
}

export const SCENES: Scene[] = calculateTimeline();

export const TOTAL_FRAMES =
  INTRO_FRAMES +
  SCENES.reduce((sum, s) => sum + s.durationInFrames, 0) +
  OUTRO_FRAMES;

// ---- 辅助 ----

export function getActiveScene(globalFrame: number): {
  scene: Scene;
  localFrame: number;
} | null {
  for (const scene of SCENES) {
    if (
      globalFrame >= scene.startFrame &&
      globalFrame < scene.startFrame + scene.durationInFrames
    ) {
      return { scene, localFrame: globalFrame - scene.startFrame };
    }
  }
  return null;
}

export function isIntro(globalFrame: number): boolean {
  return globalFrame < INTRO_FRAMES;
}

export function isOutro(globalFrame: number): boolean {
  return globalFrame >= TOTAL_FRAMES - OUTRO_FRAMES;
}

/** 获取场景在过渡阶段（前30帧/后30帧）的进度 */
export function getScenePhase(localFrame: number, duration: number) {
  const TRANSITION_IN = 30;
  const TRANSITION_OUT = 30;
  const inProgress = Math.min(1, localFrame / TRANSITION_IN);
  const outProgress = Math.min(1, (duration - localFrame) / TRANSITION_OUT);
  const holdProgress =
    localFrame >= TRANSITION_IN && localFrame < duration - TRANSITION_OUT
      ? 1
      : 0;
  return {
    inProgress,
    outProgress,
    holdProgress,
    // 0=完全隐藏 1=完全展示
    visibility: Math.min(inProgress, outProgress),
  };
}
