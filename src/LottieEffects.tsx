import { useState, useCallback, useEffect } from "react";
import "./LottieEffects.css";

type CelebrationKind = "confetti" | "stars" | "sparkle";

interface OverlayEntry {
  id: number;
  type: CelebrationKind;
  x: number;
  y: number;
}

// ─── Confetti Burst ─────────────────────────────────────────────

const CONFETTI_COLORS = [
  "#EF4444", "#3B82F6", "#22C55E", "#EAB308", "#EC4899",
  "#A855F7", "#F97316", "#14B8A6", "#F43F5E", "#6366F1",
];
const CONFETTI_SHAPES = ["circle", "rect", "rect", "circle", "rect"];

function ConfettiBurst() {
  const pieces = Array.from({ length: 16 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
    const dist = 60 + Math.random() * 80;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist + 30; // gravity bias
    const rot = Math.random() * 720 - 360;
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    const shape = CONFETTI_SHAPES[i % CONFETTI_SHAPES.length];
    const size = 6 + Math.random() * 8;
    const delay = Math.random() * 100;

    return (
      <div
        key={i}
        className={`confetti-piece confetti-${shape}`}
        style={{
          "--dx": `${dx}px`,
          "--dy": `${dy}px`,
          "--rot": `${rot}deg`,
          "--size": `${size}px`,
          backgroundColor: color,
          animationDelay: `${delay}ms`,
        } as React.CSSProperties}
      />
    );
  });

  return <div className="confetti-container">{pieces}</div>;
}

// ─── Star Celebration ───────────────────────────────────────────

const STAR_EMOJIS = ["\u{2B50}", "\u{1F31F}", "\u{2728}", "\u{1F4AB}", "\u{2B50}", "\u{1F31F}"];

function StarCelebration() {
  const stars = Array.from({ length: 8 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 8;
    const dist = 40 + Math.random() * 60;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const size = 20 + Math.random() * 20;
    const delay = i * 50;
    const emoji = STAR_EMOJIS[i % STAR_EMOJIS.length];

    return (
      <div
        key={i}
        className="star-piece"
        style={{
          "--dx": `${dx}px`,
          "--dy": `${dy}px`,
          fontSize: `${size}px`,
          animationDelay: `${delay}ms`,
        } as React.CSSProperties}
      >
        {emoji}
      </div>
    );
  });

  return (
    <div className="star-container">
      <div className="star-flash" />
      {stars}
    </div>
  );
}

// ─── Sparkle / Shimmer ──────────────────────────────────────────

function SparkleCelebration() {
  const sparkles = Array.from({ length: 10 }, (_, i) => {
    const x = (Math.random() - 0.5) * 120;
    const y = (Math.random() - 0.5) * 120;
    const size = 14 + Math.random() * 16;
    const delay = Math.random() * 400;
    const duration = 400 + Math.random() * 300;

    return (
      <div
        key={i}
        className="sparkle-piece"
        style={{
          left: `calc(50% + ${x}px)`,
          top: `calc(50% + ${y}px)`,
          fontSize: `${size}px`,
          animationDelay: `${delay}ms`,
          animationDuration: `${duration}ms`,
        }}
      >
        {"\u{2728}"}
      </div>
    );
  });

  return <div className="sparkle-container">{sparkles}</div>;
}

// ─── Durations ──────────────────────────────────────────────────

const DURATIONS: Record<CelebrationKind, number> = {
  confetti: 1800,
  stars: 1400,
  sparkle: 1000,
};

const COMPONENTS: Record<CelebrationKind, React.FC> = {
  confetti: ConfettiBurst,
  stars: StarCelebration,
  sparkle: SparkleCelebration,
};

// ─── CelebrationOverlay component ───────────────────────────────

export function CelebrationOverlay({
  type,
  x,
  y,
  onComplete,
}: {
  type: CelebrationKind;
  x: number;
  y: number;
  onComplete: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onComplete, DURATIONS[type]);
    return () => clearTimeout(timer);
  }, [type, onComplete]);

  const Component = COMPONENTS[type];

  return (
    <div className="celebration-overlay" style={{ left: x, top: y }}>
      <Component />
    </div>
  );
}

// ─── useCelebration hook ────────────────────────────────────────

let overlayId = 0;

export function useCelebration(): {
  trigger: (type: CelebrationKind, x: number, y: number) => void;
  overlays: React.ReactNode;
} {
  const [entries, setEntries] = useState<OverlayEntry[]>([]);

  const trigger = useCallback(
    (type: CelebrationKind, x: number, y: number) => {
      const id = ++overlayId;
      setEntries((prev) => [...prev, { id, type, x, y }]);
    },
    [],
  );

  const remove = useCallback((id: number) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const overlays = (
    <>
      {entries.map((entry) => (
        <CelebrationOverlay
          key={entry.id}
          type={entry.type}
          x={entry.x}
          y={entry.y}
          onComplete={() => remove(entry.id)}
        />
      ))}
    </>
  );

  return { trigger, overlays };
}
