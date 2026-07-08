import React from "react";
import {
  interpolate,
  Easing,
  spring,
  useVideoConfig,
  Sequence,
  OffthreadVideo,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { MockupType } from "../data/scenes";

// ============================================================
// MockupFrame — 设备 Mockup 框架
// 支持 browser / phone / video / card 四种样式
// 内嵌 OffthreadVideo 播放真实作品视频
// ============================================================

interface MockupFrameProps {
  type: MockupType;
  width: number;
  height: number;
  workName: string;
  placeholderColors: [string, string];
  accent: string;
  videoPath?: string;
  posterPath?: string;
  /** 入场动画进度 0→1 */
  enterProgress: number;
  /** 视频开始播放的全局帧 */
  videoStartFrame: number;
  /** 视频持续帧数 */
  videoDuration: number;
}

export const MockupFrame: React.FC<MockupFrameProps> = ({
  type,
  width,
  height,
  workName,
  placeholderColors,
  accent,
  videoPath,
  posterPath,
  enterProgress,
  videoStartFrame,
  videoDuration,
}) => {
  const eased = interpolate(enterProgress, [0, 1], [0, 1], {
    easing: Easing.out(Easing.back(1.2)),
  });
  const scale = eased;
  const opacity = interpolate(enterProgress, [0, 0.3, 1], [0, 0.5, 1], {
    extrapolateLeft: "clamp",
  });

  const containerStyle: React.CSSProperties = {
    transform: `scale(${scale})`,
    opacity,
    transformOrigin: "center bottom",
  };

  const commonMockupProps = {
    width,
    height,
    workName,
    placeholderColors,
    accent,
    videoPath,
    posterPath,
    videoStartFrame,
    videoDuration,
  };

  if (type === "browser") {
    return (
      <div style={{ ...containerStyle, width, height }}>
        <BrowserMockup {...commonMockupProps} contentHeight={height - 32} />
      </div>
    );
  }

  if (type === "phone") {
    return (
      <div style={{ ...containerStyle, width, height }}>
        <PhoneMockup {...commonMockupProps} />
      </div>
    );
  }

  if (type === "video") {
    return (
      <div style={{ ...containerStyle, width, height }}>
        <VideoMockup {...commonMockupProps} />
      </div>
    );
  }

  return (
    <div style={{ ...containerStyle, width, height }}>
      <CardMockup {...commonMockupProps} />
    </div>
  );
};

// ---- 视频内容播放器 ----

const VideoContent: React.FC<{
  videoPath?: string;
  posterPath?: string;
  videoStartFrame: number;
  videoDuration: number;
  borderRadius?: number;
  placeholderColors: [string, string];
  accent: string;
}> = ({
  videoPath,
  posterPath,
  videoStartFrame,
  videoDuration,
  borderRadius = 0,
  placeholderColors,
  accent,
}) => {
  const frame = useCurrentFrame();
  // 视频是否已开始播放
  const videoActive = frame >= videoStartFrame;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        borderRadius,
        background: `linear-gradient(135deg, ${placeholderColors[0]} 0%, ${placeholderColors[1]} 100%)`,
      }}
    >
      {/* Poster 图（视频开始前显示） */}
      {posterPath && !videoActive && (
        <Img
          src={staticFile(posterPath)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      )}
      {/* 视频 */}
      {videoPath && videoActive && (
        <Sequence
          from={videoStartFrame}
          durationInFrames={videoDuration}
          layout="absolute-fill"
        >
          <OffthreadVideo
            src={staticFile(videoPath)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
            muted
          />
        </Sequence>
      )}
      {/* 无视频时的占位 */}
      {!videoPath && <PlaceholderContent accent={accent} />}
    </div>
  );
};

// ---- Browser Mockup ----

const BrowserMockup: React.FC<{
  width: number;
  height: number;
  workName: string;
  placeholderColors: [string, string];
  accent: string;
  videoPath?: string;
  posterPath?: string;
  videoStartFrame: number;
  videoDuration: number;
  contentHeight: number;
}> = ({
  width,
  height,
  workName,
  placeholderColors,
  accent,
  videoPath,
  posterPath,
  videoStartFrame,
  videoDuration,
  contentHeight,
}) => {
  const titleBarHeight = 32;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 10,
        overflow: "hidden",
        boxShadow: "0 12px 40px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06)",
        background: "white",
        border: "1px solid rgba(0,0,0,0.06)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* 标题栏 */}
      <div
        style={{
          height: titleBarHeight,
          background: "#F0EFEB",
          display: "flex",
          alignItems: "center",
          paddingLeft: 12,
          gap: 6,
          borderBottom: "1px solid rgba(0,0,0,0.06)",
          flexShrink: 0,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF5F57" }} />
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FEBC2E" }} />
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28C840" }} />
        <div
          style={{
            marginLeft: 12,
            fontSize: 10,
            fontFamily: "'JetBrains Mono', monospace",
            color: "#999",
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            maxWidth: width - 80,
          }}
        >
          {workName.toLowerCase().replace(/\s/g, "-")}.com
        </div>
      </div>
      {/* 内容区 */}
      <div style={{ flex: 1, position: "relative" }}>
        <VideoContent
          videoPath={videoPath}
          posterPath={posterPath}
          videoStartFrame={videoStartFrame}
          videoDuration={videoDuration}
          placeholderColors={placeholderColors}
          accent={accent}
        />
      </div>
    </div>
  );
};

// ---- Phone Mockup ----

const PhoneMockup: React.FC<{
  width: number;
  height: number;
  workName: string;
  placeholderColors: [string, string];
  accent: string;
  videoPath?: string;
  posterPath?: string;
  videoStartFrame: number;
  videoDuration: number;
}> = ({
  width,
  height,
  workName,
  placeholderColors,
  accent,
  videoPath,
  posterPath,
  videoStartFrame,
  videoDuration,
}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 28,
        overflow: "hidden",
        boxShadow: "0 16px 50px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.08)",
        background: "#1A1A1A",
        padding: 6,
        position: "relative",
      }}
    >
      {/* 屏幕 */}
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 22,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <VideoContent
          videoPath={videoPath}
          posterPath={posterPath}
          videoStartFrame={videoStartFrame}
          videoDuration={videoDuration}
          placeholderColors={placeholderColors}
          accent={accent}
        />
        {/* 刘海 */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            width: 50,
            height: 14,
            borderRadius: 8,
            background: "#1A1A1A",
            zIndex: 2,
          }}
        />
      </div>
    </div>
  );
};

// ---- Video Mockup ----

const VideoMockup: React.FC<{
  width: number;
  height: number;
  workName: string;
  placeholderColors: [string, string];
  accent: string;
  videoPath?: string;
  posterPath?: string;
  videoStartFrame: number;
  videoDuration: number;
}> = ({
  width,
  height,
  workName,
  placeholderColors,
  accent,
  videoPath,
  posterPath,
  videoStartFrame,
  videoDuration,
}) => {
  const frame = useCurrentFrame();
  const videoActive = frame >= videoStartFrame;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: "0 12px 40px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06)",
        background: "#0A0A0A",
        position: "relative",
      }}
    >
      <VideoContent
        videoPath={videoPath}
        posterPath={posterPath}
        videoStartFrame={videoStartFrame}
        videoDuration={videoDuration}
        placeholderColors={placeholderColors}
        accent={accent}
      />
      {/* 播放按钮覆盖（视频开始前） */}
      {!videoActive && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
          }}
        >
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "18px solid #1A1A1A",
              borderTop: "11px solid transparent",
              borderBottom: "11px solid transparent",
              marginLeft: 4,
            }}
          />
        </div>
      )}
      {/* 底部信息条 */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "8px 12px",
          background: "linear-gradient(transparent, rgba(0,0,0,0.5))",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontFamily: "'Inter', sans-serif",
            color: "white",
            fontWeight: 500,
            opacity: 0.9,
          }}
        >
          {workName}
        </span>
        <div
          style={{
            width: 60,
            height: 3,
            borderRadius: 2,
            background: "rgba(255,255,255,0.3)",
          }}
        >
          <div
            style={{
              width: "35%",
              height: "100%",
              borderRadius: 2,
              background: accent,
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ---- Card Mockup ----

const CardMockup: React.FC<{
  width: number;
  height: number;
  workName: string;
  placeholderColors: [string, string];
  accent: string;
  videoPath?: string;
  posterPath?: string;
  videoStartFrame: number;
  videoDuration: number;
}> = ({
  width,
  height,
  workName,
  placeholderColors,
  accent,
  videoPath,
  posterPath,
  videoStartFrame,
  videoDuration,
}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
        position: "relative",
      }}
    >
      <VideoContent
        videoPath={videoPath}
        posterPath={posterPath}
        videoStartFrame={videoStartFrame}
        videoDuration={videoDuration}
        placeholderColors={placeholderColors}
        accent={accent}
      />
    </div>
  );
};

// ---- 占位内容（无视频时） ----

const PlaceholderContent: React.FC<{ accent: string }> = ({ accent }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: `2px solid ${accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.4,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
            stroke={accent}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        style={{
          fontSize: 11,
          fontFamily: "'JetBrains Mono', monospace",
          color: "rgba(26,26,26,0.4)",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
        }}
      >
        No Media
      </div>
    </div>
  );
};
