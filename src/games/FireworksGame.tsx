import { useState, useCallback, useEffect, useRef } from "react";
import { speak } from "../speak";
import { createParticleBurst } from "../animations";
import "./FireworksGame.css";

// ─── Content pool ────────────────────────────────────────────────

interface FireworkContent {
  emoji: string;
  name: string;
  phrase: string;
}

const ANIMALS: FireworkContent[] = [
  { emoji: "🐱", name: "Cat", phrase: "Cat! Meow!" },
  { emoji: "🐶", name: "Dog", phrase: "Dog! Woof!" },
  { emoji: "🦁", name: "Lion", phrase: "Lion! Roar!" },
  { emoji: "🐷", name: "Pig", phrase: "Pig! Oink!" },
  { emoji: "🐸", name: "Frog", phrase: "Frog! Ribbit!" },
  { emoji: "🦋", name: "Butterfly", phrase: "Butterfly!" },
  { emoji: "🦄", name: "Unicorn", phrase: "Unicorn!" },
  { emoji: "🐼", name: "Panda", phrase: "Panda!" },
  { emoji: "🐧", name: "Penguin", phrase: "Penguin!" },
  { emoji: "🐙", name: "Octopus", phrase: "Octopus!" },
];

const SHAPES: FireworkContent[] = [
  { emoji: "⭐", name: "Star", phrase: "Star!" },
  { emoji: "❤️", name: "Heart", phrase: "Heart!" },
  { emoji: "🌙", name: "Moon", phrase: "Moon!" },
  { emoji: "☀️", name: "Sun", phrase: "Sun!" },
  { emoji: "🌈", name: "Rainbow", phrase: "Rainbow!" },
];

const COLORS: FireworkContent[] = [
  { emoji: "🔴", name: "Red", phrase: "Red!" },
  { emoji: "🔵", name: "Blue", phrase: "Blue!" },
  { emoji: "🟢", name: "Green", phrase: "Green!" },
  { emoji: "🟡", name: "Yellow", phrase: "Yellow!" },
  { emoji: "🟣", name: "Purple", phrase: "Purple!" },
  { emoji: "🟠", name: "Orange", phrase: "Orange!" },
];

const ALL_CONTENT: FireworkContent[] = [...ANIMALS, ...SHAPES, ...COLORS];

// ─── Explosion color themes ──────────────────────────────────────

const EXPLOSION_THEMES = [
  { main: "#FFD700", glow: "rgba(255, 215, 0, 0.5)", variants: ["#FFD700", "#FFC107", "#FFEB3B", "#FFF176"] },
  { main: "#FF4444", glow: "rgba(255, 68, 68, 0.5)", variants: ["#FF4444", "#FF6B6B", "#FF8A80", "#EF5350"] },
  { main: "#4488FF", glow: "rgba(68, 136, 255, 0.5)", variants: ["#4488FF", "#64B5F6", "#42A5F5", "#82B1FF"] },
  { main: "#44DD44", glow: "rgba(68, 221, 68, 0.5)", variants: ["#44DD44", "#69F0AE", "#66BB6A", "#A5D6A7"] },
  { main: "#FF69B4", glow: "rgba(255, 105, 180, 0.5)", variants: ["#FF69B4", "#F48FB1", "#FF80AB", "#FF4081"] },
  { main: "#AA44FF", glow: "rgba(170, 68, 255, 0.5)", variants: ["#AA44FF", "#CE93D8", "#BA68C8", "#B388FF"] },
  { main: "#00DDDD", glow: "rgba(0, 221, 221, 0.5)", variants: ["#00DDDD", "#4DD0E1", "#26C6DA", "#80DEEA"] },
  { main: "#FFFFFF", glow: "rgba(255, 255, 255, 0.5)", variants: ["#FFFFFF", "#E0E0E0", "#F5F5F5", "#EEEEEE"] },
];

// ─── Helpers ─────────────────────────────────────────────────────

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let nextFireworkId = 0;

// ─── Star data (generated once) ──────────────────────────────────

interface StarData {
  id: number;
  x: number;
  y: number;
  size: number;
  twinkleDur: number;
  twinkleDelay: number;
}

function generateStars(count: number): StarData[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 2 + Math.random() * 3,
    twinkleDur: 2 + Math.random() * 4,
    twinkleDelay: Math.random() * 5,
  }));
}

// ─── Firework lifecycle types ────────────────────────────────────

interface TrailDot {
  id: number;
  x: number;
  y: number;
}

interface Spark {
  id: number;
  dx: number;
  dy: number;
  color: string;
  duration: number;
}

interface Ember {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  emoji: string;
  duration: number;
  delay: number;
}

interface Ring {
  id: number;
  color: string;
  scale: number;
  duration: number;
  delay: number;
}

type FireworkStage = "rocket" | "exploding" | "done";

interface Firework {
  id: number;
  stage: FireworkStage;
  // Tap target
  targetX: number;
  targetY: number;
  // Rocket launch origin (bottom center)
  startX: number;
  startY: number;
  // Content & theme
  content: FireworkContent;
  theme: (typeof EXPLOSION_THEMES)[number];
  // Trail dots rendered during flight
  trail: TrailDot[];
  // Explosion elements
  sparks: Spark[];
  embers: Ember[];
  rings: Ring[];
  // Timing
  createdAt: number;
  flyDuration: number;
}

// ─── Constants ───────────────────────────────────────────────────

const FLY_DURATION = 600;
const EXPLOSION_TOTAL_LIFETIME = 3200; // enough for emoji fade + embers
const SPARK_COUNT = 16;
const EMBER_COUNT = 10;
const RING_COUNT = 3;
const TRAIL_DOT_COUNT = 8;

// ─── Build explosion data ────────────────────────────────────────

function buildSparks(theme: (typeof EXPLOSION_THEMES)[number]): Spark[] {
  const sparks: Spark[] = [];
  for (let i = 0; i < SPARK_COUNT; i++) {
    const angle = (Math.PI * 2 * i) / SPARK_COUNT + (Math.random() - 0.5) * 0.3;
    const dist = 60 + Math.random() * 80;
    sparks.push({
      id: i,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist + 20, // slight gravity pull
      color: pickRandom(theme.variants),
      duration: 500 + Math.random() * 400,
    });
  }
  return sparks;
}

function buildEmbers(targetX: number, targetY: number): Ember[] {
  const embers: Ember[] = [];
  const sparkleEmojis = ["✨", "⭐", "🌟", "💫"];
  for (let i = 0; i < EMBER_COUNT; i++) {
    embers.push({
      id: i,
      x: targetX + (Math.random() - 0.5) * 80,
      y: targetY + (Math.random() - 0.5) * 40,
      dx: (Math.random() - 0.5) * 60,
      dy: 80 + Math.random() * 120,
      emoji: pickRandom(sparkleEmojis),
      duration: 1200 + Math.random() * 800,
      delay: Math.random() * 300,
    });
  }
  return embers;
}

function buildRings(theme: (typeof EXPLOSION_THEMES)[number]): Ring[] {
  const rings: Ring[] = [];
  for (let i = 0; i < RING_COUNT; i++) {
    rings.push({
      id: i,
      color: theme.variants[i % theme.variants.length],
      scale: 12 + i * 6,
      duration: 600 + i * 200,
      delay: i * 120,
    });
  }
  return rings;
}

function buildTrailDots(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
): TrailDot[] {
  const dots: TrailDot[] = [];
  for (let i = 1; i <= TRAIL_DOT_COUNT; i++) {
    const t = i / (TRAIL_DOT_COUNT + 1);
    dots.push({
      id: i,
      x: startX + (targetX - startX) * t,
      y: startY + (targetY - startY) * t,
    });
  }
  return dots;
}

// ─── Component ───────────────────────────────────────────────────

export default function FireworksGame({ onBack }: { onBack: () => void }) {
  const [stars] = useState<StarData[]>(() => generateStars(45));
  const [fireworks, setFireworks] = useState<Firework[]>([]);
  const fireworksRef = useRef<Firework[]>([]);
  const cleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Periodic cleanup of completed fireworks
  const scheduleCleanup = useCallback(() => {
    if (cleanupTimerRef.current) return;
    cleanupTimerRef.current = setTimeout(() => {
      cleanupTimerRef.current = null;
      const now = performance.now();
      const alive = fireworksRef.current.filter((fw) => {
        const totalLife = fw.flyDuration + EXPLOSION_TOTAL_LIFETIME;
        return now - fw.createdAt < totalLife;
      });
      fireworksRef.current = alive;
      setFireworks([...alive]);
      if (alive.length > 0) scheduleCleanup();
    }, 1000);
  }, []);

  // Advance rocket → exploding after fly duration
  const advanceToExplosion = useCallback(
    (fw: Firework) => {
      setTimeout(() => {
        fw.stage = "exploding";
        fw.sparks = buildSparks(fw.theme);
        fw.embers = buildEmbers(fw.targetX, fw.targetY);
        fw.rings = buildRings(fw.theme);
        setFireworks([...fireworksRef.current]);

        // Speak the content
        speak(fw.content.phrase);

        // Mark done after explosion animations finish
        setTimeout(() => {
          fw.stage = "done";
          // No need to re-render; cleanup timer will remove it
        }, EXPLOSION_TOTAL_LIFETIME);
      }, fw.flyDuration);
    },
    [],
  );

  // Create a synthetic event for createParticleBurst
  const triggerParticleBurst = useCallback((x: number, y: number) => {
    // createParticleBurst expects an event with currentTarget having getBoundingClientRect
    // We create a minimal shim
    const fakeEl = {
      getBoundingClientRect: () => ({
        left: x - 10,
        top: y - 10,
        width: 20,
        height: 20,
        right: x + 10,
        bottom: y + 10,
        x: x - 10,
        y: y - 10,
        toJSON: () => "",
      }),
    };
    const fakeEvent = { currentTarget: fakeEl } as unknown as React.MouseEvent;
    createParticleBurst(fakeEvent);
  }, []);

  const handleTap = useCallback(
    (clientX: number, clientY: number) => {
      const screenW = window.innerWidth;
      const screenH = window.innerHeight;
      const startX = screenW / 2;
      const startY = screenH;

      const content = pickRandom(ALL_CONTENT);
      const theme = pickRandom(EXPLOSION_THEMES);

      const fw: Firework = {
        id: nextFireworkId++,
        stage: "rocket",
        targetX: clientX,
        targetY: clientY,
        startX,
        startY,
        content,
        theme,
        trail: buildTrailDots(startX, startY, clientX, clientY),
        sparks: [],
        embers: [],
        rings: [],
        createdAt: performance.now(),
        flyDuration: FLY_DURATION,
      };

      fireworksRef.current = [...fireworksRef.current, fw];
      setFireworks([...fireworksRef.current]);

      advanceToExplosion(fw);

      // Trigger particle burst at target when rocket arrives
      setTimeout(() => {
        triggerParticleBurst(clientX, clientY);
      }, FLY_DURATION);

      scheduleCleanup();
    },
    [advanceToExplosion, triggerParticleBurst, scheduleCleanup],
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Ignore back button clicks
      if ((e.target as HTMLElement).closest(".back-btn")) return;
      handleTap(e.clientX, e.clientY);
    },
    [handleTap],
  );

  const handleTouch = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest(".back-btn")) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (touch) {
        handleTap(touch.clientX, touch.clientY);
      }
    },
    [handleTap],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current) {
        clearTimeout(cleanupTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      className="fireworks-sky"
      onClick={handleClick}
      onTouchStart={handleTouch}
    >
      <button className="back-btn" onClick={onBack}>
        &#8592;
      </button>

      {/* Moon */}
      <div className="fw-moon" />

      {/* Stars */}
      {stars.map((s) => (
        <div
          key={s.id}
          className="fw-star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            ["--twinkle-dur" as string]: `${s.twinkleDur}s`,
            ["--twinkle-delay" as string]: `${s.twinkleDelay}s`,
          }}
        />
      ))}

      {/* Fireworks */}
      {fireworks.map((fw) => (
        <FireworkElement key={fw.id} fw={fw} />
      ))}
    </div>
  );
}

// ─── Individual firework renderer ────────────────────────────────

function FireworkElement({ fw }: { fw: Firework }) {
  // Compute rocket offsets relative to component origin (0,0 = top-left of screen)
  const rocketStartX = fw.startX - 4; // center the 8px dot
  const rocketStartY = fw.startY - 4;
  const rocketEndX = fw.targetX - 4;
  const rocketEndY = fw.targetY - 4;

  return (
    <>
      {/* Rocket (visible during "rocket" stage) */}
      {fw.stage === "rocket" && (
        <>
          <div
            className="fw-rocket"
            style={{
              left: 0,
              top: 0,
              ["--start-x" as string]: `${rocketStartX}px`,
              ["--start-y" as string]: `${rocketStartY}px`,
              ["--end-x" as string]: `${rocketEndX}px`,
              ["--end-y" as string]: `${rocketEndY}px`,
              ["--fly-dur" as string]: `${fw.flyDuration}ms`,
              ["--rocket-color" as string]: fw.theme.main,
              ["--rocket-glow" as string]: fw.theme.glow,
            }}
          />
          {/* Trail dots along the path, with staggered appearance */}
          {fw.trail.map((dot, i) => (
            <div
              key={dot.id}
              className="fw-trail-dot"
              style={{
                left: dot.x,
                top: dot.y,
                ["--rocket-color" as string]: fw.theme.main,
                ["--rocket-glow" as string]: fw.theme.glow,
                animationDelay: `${(i / fw.trail.length) * fw.flyDuration}ms`,
              }}
            />
          ))}
        </>
      )}

      {/* Explosion phase */}
      {fw.stage === "exploding" && (
        <>
          {/* Central flash */}
          <div
            className="fw-flash"
            style={{
              left: fw.targetX,
              top: fw.targetY,
              ["--flash-color" as string]: fw.theme.glow,
            }}
          />

          {/* Concentric rings */}
          {fw.rings.map((ring) => (
            <div
              key={ring.id}
              className="fw-ring"
              style={{
                left: fw.targetX,
                top: fw.targetY,
                ["--ring-color" as string]: ring.color,
                ["--ring-scale" as string]: String(ring.scale),
                ["--ring-dur" as string]: `${ring.duration}ms`,
                ["--ring-delay" as string]: `${ring.delay}ms`,
              }}
            />
          ))}

          {/* Sparks */}
          {fw.sparks.map((spark) => (
            <div
              key={spark.id}
              className="fw-spark"
              style={{
                left: fw.targetX,
                top: fw.targetY,
                ["--spark-dx" as string]: `${spark.dx}px`,
                ["--spark-dy" as string]: `${spark.dy}px`,
                ["--spark-color" as string]: spark.color,
                ["--spark-dur" as string]: `${spark.duration}ms`,
              }}
            />
          ))}

          {/* Big emoji reveal */}
          <div
            className="fw-emoji"
            style={{
              left: fw.targetX,
              top: fw.targetY,
              ["--label-glow" as string]: fw.theme.glow,
            }}
          >
            <span className="fw-emoji-char">{fw.content.emoji}</span>
            <span className="fw-emoji-label">{fw.content.name}</span>
          </div>

          {/* Falling embers */}
          {fw.embers.map((ember) => (
            <div
              key={ember.id}
              className="fw-ember"
              style={{
                left: ember.x,
                top: ember.y,
                ["--ember-dx" as string]: `${ember.dx}px`,
                ["--ember-dy" as string]: `${ember.dy}px`,
                ["--ember-dur" as string]: `${ember.duration}ms`,
                ["--ember-delay" as string]: `${ember.delay}ms`,
              }}
            >
              {ember.emoji}
            </div>
          ))}
        </>
      )}
    </>
  );
}
