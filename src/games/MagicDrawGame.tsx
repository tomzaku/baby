import { useCallback, useRef, useState } from "react";
import { speak } from "../speak";
import { createParticleBurst } from "../animations";
import "./MagicDrawGame.css";

const CONTENT_POOL = [
  { emoji: "🐱", name: "Cat" },
  { emoji: "🐶", name: "Dog" },
  { emoji: "🐮", name: "Cow" },
  { emoji: "🦁", name: "Lion" },
  { emoji: "🐷", name: "Pig" },
  { emoji: "🐸", name: "Frog" },
  { emoji: "🐔", name: "Chicken" },
  { emoji: "🦋", name: "Butterfly" },
  { emoji: "🐙", name: "Octopus" },
  { emoji: "🐠", name: "Fish" },
  { emoji: "🦄", name: "Unicorn" },
  { emoji: "🐼", name: "Panda" },
  { emoji: "⭐", name: "Star" },
  { emoji: "❤️", name: "Heart" },
  { emoji: "🌙", name: "Moon" },
  { emoji: "☀️", name: "Sun" },
  { emoji: "💎", name: "Diamond" },
  { emoji: "🔶", name: "Diamond" },
  { emoji: "🔴", name: "Red" },
  { emoji: "🔵", name: "Blue" },
  { emoji: "🟢", name: "Green" },
  { emoji: "🟡", name: "Yellow" },
  { emoji: "🟣", name: "Purple" },
  { emoji: "🟠", name: "Orange" },
  { emoji: "🌈", name: "Rainbow" },
  { emoji: "🌸", name: "Flower" },
  { emoji: "🎈", name: "Balloon" },
  { emoji: "🎀", name: "Bow" },
  { emoji: "🍎", name: "Apple" },
  { emoji: "🍌", name: "Banana" },
  { emoji: "🌻", name: "Sunflower" },
  { emoji: "🎵", name: "Music" },
];

const RAINBOW_COLORS = [
  "#FF0000",
  "#FF7700",
  "#FFDD00",
  "#00FF00",
  "#0088FF",
  "#8800FF",
  "#FF00FF",
];

const MAX_ITEMS = 50;
const SPAWN_DISTANCE = 80;
const SPEAK_THROTTLE_MS = 800;
const TRAIL_DOT_SIZE = 18;

interface SpawnedItem {
  id: number;
  emoji: string;
  name: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  floatDelay: number;
  clearing: boolean;
}

interface TrailDot {
  id: number;
  x: number;
  y: number;
  color: string;
}

function randomItem() {
  return CONTENT_POOL[Math.floor(Math.random() * CONTENT_POOL.length)];
}

function distance(x1: number, y1: number, x2: number, y2: number) {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

export default function MagicDrawGame({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<SpawnedItem[]>([]);
  const [trailDots, setTrailDots] = useState<TrailDot[]>([]);
  const [clearing, setClearing] = useState(false);

  const nextIdRef = useRef(0);
  const trailIdRef = useRef(0);
  const colorIndexRef = useRef(0);
  const lastSpawnPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastSpeakTimeRef = useRef(0);
  const isDraggingRef = useRef(false);
  const clearBtnRef = useRef<HTMLButtonElement>(null);

  const getNextColor = useCallback(() => {
    const color = RAINBOW_COLORS[colorIndexRef.current % RAINBOW_COLORS.length];
    colorIndexRef.current++;
    return color;
  }, []);

  const throttledSpeak = useCallback((text: string) => {
    const now = Date.now();
    if (now - lastSpeakTimeRef.current >= SPEAK_THROTTLE_MS) {
      lastSpeakTimeRef.current = now;
      speak(text);
    }
  }, []);

  const spawnItem = useCallback(
    (x: number, y: number) => {
      const { emoji, name } = randomItem();
      const size = 30 + Math.random() * 30;
      const rotation = Math.random() * 40 - 20;
      const floatDelay = Math.random() * 2;

      const newItem: SpawnedItem = {
        id: nextIdRef.current++,
        emoji,
        name,
        x: x - size / 2,
        y: y - size / 2,
        size,
        rotation,
        floatDelay,
        clearing: false,
      };

      setItems((prev) => {
        const next = [...prev, newItem];
        if (next.length > MAX_ITEMS) {
          return next.slice(next.length - MAX_ITEMS);
        }
        return next;
      });

      throttledSpeak(name);
    },
    [throttledSpeak]
  );

  const addTrailDot = useCallback(
    (x: number, y: number) => {
      const color = getNextColor();
      const dot: TrailDot = {
        id: trailIdRef.current++,
        x: x - TRAIL_DOT_SIZE / 2,
        y: y - TRAIL_DOT_SIZE / 2,
        color,
      };
      setTrailDots((prev) => {
        const next = [...prev, dot];
        // Keep trail dots manageable — remove old ones
        if (next.length > 300) {
          return next.slice(next.length - 200);
        }
        return next;
      });
    },
    [getNextColor]
  );

  const handlePointerStart = useCallback(
    (x: number, y: number) => {
      isDraggingRef.current = true;
      lastSpawnPosRef.current = { x, y };
      addTrailDot(x, y);
    },
    [addTrailDot]
  );

  const handlePointerMove = useCallback(
    (x: number, y: number) => {
      if (!isDraggingRef.current) return;

      addTrailDot(x, y);

      const last = lastSpawnPosRef.current;
      if (last && distance(last.x, last.y, x, y) >= SPAWN_DISTANCE) {
        spawnItem(x, y);
        lastSpawnPosRef.current = { x, y };
      }
    },
    [addTrailDot, spawnItem]
  );

  const handlePointerEnd = useCallback(
    (x: number, y: number) => {
      const last = lastSpawnPosRef.current;
      // If the user just tapped (no significant drag), spawn an item
      if (last && distance(last.x, last.y, x, y) < 10) {
        spawnItem(x, y);
      }
      isDraggingRef.current = false;
      lastSpawnPosRef.current = null;
    },
    [spawnItem]
  );

  // Touch event handlers
  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      handlePointerStart(touch.clientX, touch.clientY);
    },
    [handlePointerStart]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      handlePointerMove(touch.clientX, touch.clientY);
    },
    [handlePointerMove]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.changedTouches[0];
      handlePointerEnd(touch.clientX, touch.clientY);
    },
    [handlePointerEnd]
  );

  // Mouse event handlers (desktop testing)
  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      handlePointerStart(e.clientX, e.clientY);
    },
    [handlePointerStart]
  );

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      handlePointerMove(e.clientX, e.clientY);
    },
    [handlePointerMove]
  );

  const onMouseUp = useCallback(
    (e: React.MouseEvent) => {
      handlePointerEnd(e.clientX, e.clientY);
    },
    [handlePointerEnd]
  );

  // Particle burst on tap (using a synthetic event targeting the draw area)
  const handleTapBurst = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      createParticleBurst(e);
    },
    []
  );

  const handleClear = useCallback(() => {
    if (clearing) return;

    // Spin the button
    const btn = clearBtnRef.current;
    if (btn) {
      btn.classList.remove("magic-clear-btn-spin");
      void btn.offsetWidth;
      btn.classList.add("magic-clear-btn-spin");
    }

    // Mark all items as clearing
    setClearing(true);
    setItems((prev) => prev.map((item) => ({ ...item, clearing: true })));

    // After swirl animation, remove everything
    setTimeout(() => {
      setItems([]);
      setTrailDots([]);
      setClearing(false);
    }, 850);
  }, [clearing]);

  // Clean up expired trail dots
  const handleTrailDotAnimEnd = useCallback((dotId: number) => {
    setTrailDots((prev) => prev.filter((d) => d.id !== dotId));
  }, []);

  return (
    <div
      className="magic-draw-screen"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onClick={handleTapBurst}
    >
      {/* Trail dots layer */}
      <div className="magic-draw-canvas">
        {trailDots.map((dot) => (
          <div
            key={dot.id}
            className="trail-dot"
            style={{
              left: dot.x,
              top: dot.y,
              width: TRAIL_DOT_SIZE,
              height: TRAIL_DOT_SIZE,
              backgroundColor: dot.color,
              boxShadow: `0 0 12px 4px ${dot.color}80`,
            }}
            onAnimationEnd={() => handleTrailDotAnimEnd(dot.id)}
          />
        ))}
      </div>

      {/* Spawned items layer */}
      <div className="magic-draw-items">
        {items.map((item) => (
          <div
            key={item.id}
            className={`magic-item${item.clearing ? " magic-item-clear" : ""}`}
            style={{
              left: item.x,
              top: item.y,
              fontSize: item.size,
              transform: `rotate(${item.rotation}deg)`,
              animationDelay: item.clearing
                ? `${Math.random() * 300}ms`
                : `0ms, ${400 + item.floatDelay * 1000}ms`,
            }}
          >
            {item.emoji}
          </div>
        ))}
      </div>

      {/* Back button */}
      <button
        className="back-btn"
        onClick={(e) => {
          e.stopPropagation();
          onBack();
        }}
        style={{ zIndex: 100 }}
      >
        &#8592;
      </button>

      {/* Magic wand clear button */}
      <button
        ref={clearBtnRef}
        className="magic-clear-btn"
        onClick={(e) => {
          e.stopPropagation();
          handleClear();
        }}
        aria-label="Clear canvas"
      >
        🪄
      </button>
    </div>
  );
}
