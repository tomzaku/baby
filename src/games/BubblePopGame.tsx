import { useCallback, useEffect, useRef, useState } from "react";
import { speak } from "../speak";
import { createParticleBurst } from "../animations";
import { useCelebration } from "../LottieEffects";
import "./BubblePopGame.css";

// ---------------------------------------------------------------------------
// Content data
// ---------------------------------------------------------------------------

interface BubbleContent {
  emoji: string;
  label: string;
  speakText: string;
  color: string;
}

const ANIMALS: BubbleContent[] = [
  { emoji: "🐱", label: "Cat", speakText: "Cat", color: "#FFB7B2" },
  { emoji: "🐶", label: "Dog", speakText: "Dog", color: "#FFDAC1" },
  { emoji: "🐮", label: "Cow", speakText: "Cow", color: "#B5EAD7" },
  { emoji: "🦆", label: "Duck", speakText: "Duck", color: "#FFF5BA" },
  { emoji: "🐷", label: "Pig", speakText: "Pig", color: "#FFB7B2" },
  { emoji: "🐑", label: "Sheep", speakText: "Sheep", color: "#E2F0CB" },
  { emoji: "🐴", label: "Horse", speakText: "Horse", color: "#FFDAC1" },
  { emoji: "🦁", label: "Lion", speakText: "Lion", color: "#FFD700" },
  { emoji: "🐵", label: "Monkey", speakText: "Monkey", color: "#FFDAC1" },
  { emoji: "🐦", label: "Bird", speakText: "Bird", color: "#C7CEEA" },
  { emoji: "🐟", label: "Fish", speakText: "Fish", color: "#B5EAD7" },
  { emoji: "🐸", label: "Frog", speakText: "Frog", color: "#B5EAD7" },
];

const COLORS: BubbleContent[] = [
  { emoji: "🔴", label: "Red", speakText: "Red", color: "#FF6B6B" },
  { emoji: "🟠", label: "Orange", speakText: "Orange", color: "#FFA94D" },
  { emoji: "🟡", label: "Yellow", speakText: "Yellow", color: "#FFD43B" },
  { emoji: "🟢", label: "Green", speakText: "Green", color: "#69DB7C" },
  { emoji: "🔵", label: "Blue", speakText: "Blue", color: "#74C0FC" },
  { emoji: "🟣", label: "Purple", speakText: "Purple", color: "#DA77F2" },
  { emoji: "🩷", label: "Pink", speakText: "Pink", color: "#F783AC" },
];

const LETTERS: BubbleContent[] = [
  { emoji: "A", label: "Apple", speakText: "A is for Apple", color: "#FF6B6B" },
  { emoji: "B", label: "Ball", speakText: "B is for Ball", color: "#74C0FC" },
  { emoji: "C", label: "Cat", speakText: "C is for Cat", color: "#FFD43B" },
  { emoji: "D", label: "Dog", speakText: "D is for Dog", color: "#69DB7C" },
  { emoji: "E", label: "Egg", speakText: "E is for Egg", color: "#FFA94D" },
  { emoji: "F", label: "Fish", speakText: "F is for Fish", color: "#DA77F2" },
  { emoji: "G", label: "Grape", speakText: "G is for Grape", color: "#B197FC" },
  { emoji: "H", label: "Hat", speakText: "H is for Hat", color: "#FF6B6B" },
  { emoji: "M", label: "Moon", speakText: "M is for Moon", color: "#FFD43B" },
  { emoji: "S", label: "Sun", speakText: "S is for Sun", color: "#FFA94D" },
  { emoji: "Z", label: "Zebra", speakText: "Z is for Zebra", color: "#868E96" },
];

const SHAPES: BubbleContent[] = [
  { emoji: "⭐", label: "Star", speakText: "Star", color: "#FFD43B" },
  { emoji: "❤️", label: "Heart", speakText: "Heart", color: "#FF6B6B" },
  { emoji: "🔷", label: "Diamond", speakText: "Diamond", color: "#74C0FC" },
  { emoji: "⬟", label: "Pentagon", speakText: "Pentagon", color: "#69DB7C" },
  { emoji: "🌙", label: "Moon", speakText: "Moon", color: "#FFD43B" },
  { emoji: "☀️", label: "Sun", speakText: "Sun", color: "#FFA94D" },
];

const NUMBERS: BubbleContent[] = Array.from({ length: 10 }, (_, i) => ({
  emoji: String(i + 1),
  label: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][i],
  speakText: String(i + 1),
  color: [
    "#FF6B6B", "#FFA94D", "#FFD43B", "#69DB7C", "#74C0FC",
    "#DA77F2", "#F783AC", "#FF6B6B", "#B197FC", "#69DB7C",
  ][i],
}));

const ALL_CONTENT: BubbleContent[] = [
  ...ANIMALS,
  ...COLORS,
  ...LETTERS,
  ...SHAPES,
  ...NUMBERS,
];

// ---------------------------------------------------------------------------
// Bubble physics state
// ---------------------------------------------------------------------------

interface Bubble {
  id: number;
  content: BubbleContent;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  popping: boolean;
  spawning: boolean;
  spawnTime: number;
}

const BUBBLE_COUNT_MIN = 8;
const BUBBLE_COUNT_MAX = 12;
const BUBBLE_SIZE_MIN = 80;
const BUBBLE_SIZE_MAX = 100;
const MAX_SPEED = 1.2;
const BOUNCE_DAMPING = 0.8;
const SPAWN_DURATION = 500;
const POP_DURATION = 400;

let nextId = 0;

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createBubble(screenW: number, screenH: number): Bubble {
  const size = BUBBLE_SIZE_MIN + Math.random() * (BUBBLE_SIZE_MAX - BUBBLE_SIZE_MIN);
  const margin = size;
  return {
    id: nextId++,
    content: randomPick(ALL_CONTENT),
    x: margin + Math.random() * (screenW - 2 * margin),
    y: margin + Math.random() * (screenH - 2 * margin),
    vx: (Math.random() - 0.5) * MAX_SPEED * 2,
    vy: (Math.random() - 0.5) * MAX_SPEED * 2,
    size,
    popping: false,
    spawning: true,
    spawnTime: performance.now(),
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BubblePopGame({ onBack }: { onBack: () => void }) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const bubblesRef = useRef<Bubble[]>([]);
  const rafRef = useRef<number>(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const { trigger: triggerCelebration, overlays: celebrationOverlays } = useCelebration();

  // Initialise bubbles
  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = BUBBLE_COUNT_MIN + Math.floor(Math.random() * (BUBBLE_COUNT_MAX - BUBBLE_COUNT_MIN + 1));
    const initial: Bubble[] = [];
    for (let i = 0; i < count; i++) {
      initial.push(createBubble(w, h));
    }
    bubblesRef.current = initial;
    setBubbles(initial);
  }, []);

  // Animation loop
  useEffect(() => {
    let lastTime = performance.now();

    function tick(now: number) {
      const dt = Math.min(now - lastTime, 32); // cap delta to ~30fps min
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const live = bubblesRef.current;

      // Remove finished pop animations
      const filtered = live.filter((b) => {
        if (b.popping && now - b.spawnTime > POP_DURATION) {
  
          return false;
        }
        return true;
      });

      // Spawn new bubbles if below minimum
      while (filtered.length < BUBBLE_COUNT_MIN) {
        filtered.push(createBubble(w, h));

      }

      // Update physics for non-popping bubbles
      for (const b of filtered) {
        if (b.popping) continue;

        // Gentle random drift
        b.vx += (Math.random() - 0.5) * 0.04 * (dt / 16);
        b.vy += (Math.random() - 0.5) * 0.04 * (dt / 16);

        // Clamp speed
        const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (speed > MAX_SPEED) {
          b.vx = (b.vx / speed) * MAX_SPEED;
          b.vy = (b.vy / speed) * MAX_SPEED;
        }

        b.x += b.vx * (dt / 16);
        b.y += b.vy * (dt / 16);

        // Bounce off walls
        const pad = 8;
        if (b.x < pad) {
          b.x = pad;
          b.vx = Math.abs(b.vx) * BOUNCE_DAMPING;
  
        } else if (b.x + b.size > w - pad) {
          b.x = w - pad - b.size;
          b.vx = -Math.abs(b.vx) * BOUNCE_DAMPING;
  
        }
        if (b.y < pad) {
          b.y = pad;
          b.vy = Math.abs(b.vy) * BOUNCE_DAMPING;
  
        } else if (b.y + b.size > h - pad) {
          b.y = h - pad - b.size;
          b.vy = -Math.abs(b.vy) * BOUNCE_DAMPING;
  
        }

        // Mark spawning as done
        if (b.spawning && now - b.spawnTime > SPAWN_DURATION) {
          b.spawning = false;
        }
      }

      bubblesRef.current = filtered;
      // Always re-render to move bubbles smoothly
      setBubbles([...filtered]);

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Pop handler
  const handlePop = useCallback(
    (e: React.MouseEvent | React.TouchEvent, bubbleId: number) => {
      e.stopPropagation();
      const bubble = bubblesRef.current.find((b) => b.id === bubbleId);
      if (!bubble || bubble.popping) return;

      bubble.popping = true;
      bubble.spawnTime = performance.now(); // reuse for pop timer

      createParticleBurst(e);
      {
        const clientX = "touches" in e ? e.changedTouches[0].clientX : e.clientX;
        const clientY = "touches" in e ? e.changedTouches[0].clientY : e.clientY;
        triggerCelebration("sparkle", clientX, clientY);
      }
      speak(bubble.content.speakText);

      // Immediately push a replacement so count stays up
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (bubblesRef.current.filter((b) => !b.popping).length < BUBBLE_COUNT_MAX) {
        bubblesRef.current.push(createBubble(w, h));
      }

      setBubbles([...bubblesRef.current]);
    },
    [],
  );

  // Determine if content is a letter/number (plain text) vs emoji
  const isTextEmoji = (emoji: string) => /^[A-Z0-9]+$/.test(emoji);

  return (
    <div className="bubble-pop-screen" ref={screenRef}>
      {celebrationOverlays}
      <button className="back-btn" onClick={onBack}>
        &#8592;
      </button>

      {bubbles.map((b) => (
        <div
          key={b.id}
          className={`bubble${b.popping ? " bubble-popping" : ""}${b.spawning ? " bubble-spawning" : ""}`}
          style={{
            left: b.x,
            top: b.y,
            width: b.size,
            height: b.size,
            background: `radial-gradient(circle at 35% 35%, ${b.content.color}88, ${b.content.color})`,
          }}
          onClick={(e) => handlePop(e, b.id)}
          onTouchEnd={(e) => {
            // Prevent ghost click on touch devices
            e.preventDefault();
            handlePop(e, b.id);
          }}
        >
          <span
            className="bubble-emoji"
            style={
              isTextEmoji(b.content.emoji)
                ? { fontWeight: 900, fontSize: 36, color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,0.2)" }
                : undefined
            }
          >
            {b.content.emoji}
          </span>
          <span className="bubble-label">{b.content.label}</span>
        </div>
      ))}
    </div>
  );
}
