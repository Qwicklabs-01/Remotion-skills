import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  Sequence,
  spring,
  continueRender,
  delayRender,
} from "remotion";
import React, { useEffect, useState } from "react";

// ─── Font Loading ───────────────────────────────────────────────────────────
const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700;800&display=swap";

const useFont = () => {
  const [handle] = useState(() => delayRender("Loading Outfit font"));

  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_URL;
    link.rel = "stylesheet";
    link.onload = () => continueRender(handle);
    link.onerror = () => continueRender(handle);
    document.head.appendChild(link);
  }, [handle]);
};

// ─── Floating Word Component ────────────────────────────────────────────────
const FloatingWord: React.FC<{
  text: string;
  index: number;
  totalWords: number;
}> = ({ text, index, totalWords }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1: Entrance — words drift in from scattered positions (0-60 frames)
  const entranceProgress = interpolate(frame, [0, 2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Phase 2: Orbital drift — gentle zero-gravity orbiting (continuous)
  const orbitAngle = (frame * 0.008 + (index * Math.PI * 2) / totalWords);
  const orbitRadiusX = 20 + index * 8;
  const orbitRadiusY = 12 + index * 5;
  const orbitX = Math.sin(orbitAngle) * orbitRadiusX;
  const orbitY = Math.cos(orbitAngle * 0.7) * orbitRadiusY;

  // Phase 3: Z-axis drift — words float toward and away from camera
  const zDrift = Math.sin(frame * 0.015 + index * 1.5) * 0.08;
  const scaleZ = 1 + zDrift;

  // Phase 4: Shatter at frame 60 (2 seconds) and snap back
  const shatterTrigger = 2 * fps;
  const shatterDuration = fps; // 1 second to shatter
  const snapBackStart = shatterTrigger + shatterDuration;
  const snapBackDuration = Math.round(fps * 0.8);

  // Shatter: letters explode outward
  const shatterProgress = interpolate(
    frame,
    [shatterTrigger, shatterTrigger + shatterDuration * 0.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.exp) }
  );

  // Snap back: elastic return
  const snapProgress = interpolate(
    frame,
    [snapBackStart, snapBackStart + snapBackDuration],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.34, 1.56, 0.64, 1), // Elastic overshoot
    }
  );

  // Combined shatter intensity (rises then falls)
  const shatterIntensity = shatterProgress * (1 - snapProgress);

  // Entrance scatter positions
  const scatterX = (index - 1) * 200 + Math.sin(index * 3.7) * 300;
  const scatterY = Math.cos(index * 2.1) * 250;

  // Final position: centered horizontally, stacked or inline
  const wordSpacing = 140;
  const baseX = (index - (totalWords - 1) / 2) * wordSpacing * 3;
  const baseY = 0;

  // Entrance animation: scatter to center
  const x = interpolate(entranceProgress, [0, 1], [scatterX, baseX]);
  const y = interpolate(entranceProgress, [0, 1], [scatterY, baseY]);

  // Opacity
  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle rotation
  const rotation = interpolate(entranceProgress, [0, 1], [15 - index * 10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) + Math.sin(frame * 0.02 + index) * 1.5;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) translate(${x + orbitX}px, ${y + orbitY}px) scale(${scaleZ}) rotate(${rotation}deg)`,
        opacity,
        display: "flex",
        gap: 2,
      }}
    >
      {text.split("").map((char, charIdx) => {
        // Per-letter shatter offset
        const charAngle = (charIdx * Math.PI * 2) / text.length + index * 1.2;
        const charShatterX = Math.cos(charAngle) * 120 * shatterIntensity;
        const charShatterY = Math.sin(charAngle) * 80 * shatterIntensity;
        const charShatterRotation = (charIdx % 2 === 0 ? 1 : -1) * 45 * shatterIntensity;
        const charShatterScale = 1 + shatterIntensity * 0.3;

        return (
          <span
            key={charIdx}
            style={{
              display: "inline-block",
              fontFamily: "'Outfit', sans-serif",
              fontSize: 72,
              fontWeight: 800,
              color: "transparent",
              backgroundImage: `linear-gradient(135deg, #e0e0e0 0%, #ffffff 40%, #a0a0a0 100%)`,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              letterSpacing: 4,
              textTransform: "uppercase",
              transform: `translate(${charShatterX}px, ${charShatterY}px) rotate(${charShatterRotation}deg) scale(${charShatterScale})`,
              textShadow: "none",
              filter: `drop-shadow(0 0 ${8 + shatterIntensity * 20}px rgba(255,255,255,0.15))`,
              transition: "none",
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};

// ─── Moving Point Light ─────────────────────────────────────────────────────
const PointLight: React.FC<{
  color: string;
  speed: number;
  radius: number;
  offsetAngle: number;
  size: number;
}> = ({ color, speed, radius, offsetAngle, size }) => {
  const frame = useCurrentFrame();
  const angle = frame * speed + offsetAngle;
  const x = 50 + Math.sin(angle) * radius;
  const y = 50 + Math.cos(angle * 0.6) * radius * 0.7;

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color}40 0%, ${color}15 30%, transparent 70%)`,
        transform: "translate(-50%, -50%)",
        filter: `blur(${size * 0.3}px)`,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

// ─── Obsidian Glass Particle ────────────────────────────────────────────────
const GlassParticle: React.FC<{
  index: number;
}> = ({ index }) => {
  const frame = useCurrentFrame();
  const seed = index * 137.508; // Golden angle for distribution

  const x = ((seed * 7.3) % 100);
  const baseY = ((seed * 13.1) % 100);
  const y = baseY + Math.sin(frame * 0.01 + seed) * 3; // subtle float
  const size = 1 + (seed % 3);
  const opacity = 0.08 + Math.sin(frame * 0.02 + seed * 0.5) * 0.06;

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: `rgba(255, 255, 255, ${opacity})`,
      }}
    />
  );
};

// ─── Anisotropic Edge Highlight ──────────────────────────────────────────────
const EdgeHighlight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sweep = interpolate(frame, [0, 6 * fps], [0, 360], {
    extrapolateRight: "extend",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `conic-gradient(from ${sweep}deg at 50% 50%, transparent 0deg, rgba(0,255,255,0.03) 30deg, transparent 60deg, rgba(255,0,255,0.03) 180deg, transparent 210deg, rgba(0,255,255,0.02) 330deg, transparent 360deg)`,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

// ─── Subtitle Component ──────────────────────────────────────────────────────
const SubtitleLine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const subtitleDelay = 3.5 * fps;
  const progress = interpolate(
    frame,
    [subtitleDelay, subtitleDelay + fps],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }
  );

  const lineWidth = interpolate(progress, [0, 1], [0, 200]);
  const textOpacity = interpolate(frame, [subtitleDelay + fps * 0.5, subtitleDelay + fps], [0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: "28%",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div
        style={{
          width: lineWidth,
          height: 1,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
        }}
      />
      <span
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: 16,
          fontWeight: 300,
          color: `rgba(255, 255, 255, ${textOpacity})`,
          letterSpacing: 8,
          textTransform: "uppercase",
        }}
      >
        Create · Inspire · Elevate
      </span>
    </div>
  );
};

// ─── Main Composition ───────────────────────────────────────────────────────
export const MyComposition = () => {
  useFont();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = ["Stories", "Ideas", "Creator"];

  // Background vignette pulse
  const vignettePulse = 0.7 + Math.sin(frame * 0.03) * 0.05;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a0f",
        overflow: "hidden",
      }}
    >
      {/* Obsidian glass texture — subtle noise particles */}
      {Array.from({ length: 60 }).map((_, i) => (
        <GlassParticle key={i} index={i} />
      ))}

      {/* Vignette overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 70% 60% at 50% 50%, transparent 0%, rgba(5, 5, 15, ${vignettePulse}) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Anisotropic edge highlights */}
      <EdgeHighlight />

      {/* Moving Cyan Point Light */}
      <PointLight
        color="#00ffff"
        speed={0.025}
        radius={25}
        offsetAngle={0}
        size={500}
      />

      {/* Moving Magenta Point Light */}
      <PointLight
        color="#ff00ff"
        speed={0.02}
        radius={22}
        offsetAngle={Math.PI}
        size={450}
      />

      {/* Secondary subtle warm light */}
      <PointLight
        color="#4400ff"
        speed={0.015}
        radius={18}
        offsetAngle={Math.PI * 0.5}
        size={350}
      />

      {/* Floating Words — zero-gravity text */}
      {words.map((word, index) => (
        <Sequence key={word} from={index * 8} layout="none">
          <FloatingWord
            text={word}
            index={index}
            totalWords={words.length}
          />
        </Sequence>
      ))}

      {/* Subtitle line */}
      <SubtitleLine />

      {/* Bottom gradient fade */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "15%",
          background: "linear-gradient(to top, #0a0a0f, transparent)",
          pointerEvents: "none",
        }}
      />

      {/* Top gradient fade */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "10%",
          background: "linear-gradient(to bottom, #0a0a0f, transparent)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
