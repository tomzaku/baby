import { useState, useCallback, useRef } from "react";
import { speak } from "../speak";
import { createParticleBurst } from "../animations";
import { useCelebration } from "../LottieEffects";
import "./SurpriseEggsGame.css";

// ─── Content pool ───────────────────────────────────────────────

interface SurpriseItem {
  emoji: string;
  name: string;
  phrase: string;
}

const ANIMALS: SurpriseItem[] = [
  { emoji: "🐱", name: "Cat", phrase: "Cat! Meow!" },
  { emoji: "🐶", name: "Dog", phrase: "Dog! Woof!" },
  { emoji: "🐮", name: "Cow", phrase: "Cow! Moo!" },
  { emoji: "🦁", name: "Lion", phrase: "Lion! Roar!" },
  { emoji: "🐷", name: "Pig", phrase: "Pig! Oink!" },
  { emoji: "🐸", name: "Frog", phrase: "Frog! Ribbit!" },
  { emoji: "🐔", name: "Chicken", phrase: "Chicken! Cluck!" },
  { emoji: "🦋", name: "Butterfly", phrase: "Butterfly!" },
];

const COLORS: SurpriseItem[] = [
  { emoji: "🔴", name: "Red", phrase: "Red!" },
  { emoji: "🔵", name: "Blue", phrase: "Blue!" },
  { emoji: "🟢", name: "Green", phrase: "Green!" },
  { emoji: "🟡", name: "Yellow", phrase: "Yellow!" },
  { emoji: "🟣", name: "Purple", phrase: "Purple!" },
  { emoji: "🟠", name: "Orange", phrase: "Orange!" },
];

const SHAPES: SurpriseItem[] = [
  { emoji: "⭐", name: "Star", phrase: "Star!" },
  { emoji: "❤️", name: "Heart", phrase: "Heart!" },
  { emoji: "🌙", name: "Moon", phrase: "Moon!" },
  { emoji: "☀️", name: "Sun", phrase: "Sun!" },
];

const NUMBERS: SurpriseItem[] = [
  { emoji: "1️⃣", name: "One", phrase: "One!" },
  { emoji: "2️⃣", name: "Two", phrase: "Two! 1, 2!" },
  { emoji: "3️⃣", name: "Three", phrase: "Three! 1, 2, 3!" },
];

const ALL_ITEMS: SurpriseItem[] = [...ANIMALS, ...COLORS, ...SHAPES, ...NUMBERS];

// ─── Egg colors ─────────────────────────────────────────────────

const EGG_COLORS = [
  { base: "#FF9AA2", band: "#E07A82" }, // pink
  { base: "#FFB7B2", band: "#D9918A" }, // salmon
  { base: "#FFDAC1", band: "#D4B49E" }, // peach
  { base: "#E2F0CB", band: "#B8CC9E" }, // light green
  { base: "#B5EAD7", band: "#8CC4AC" }, // mint
  { base: "#C7CEEA", band: "#9BA2C4" }, // lavender
  { base: "#A8E6CF", band: "#7CC4A6" }, // seafoam
  { base: "#FFD3E0", band: "#D9ABBA" }, // blush
  { base: "#D4A5FF", band: "#B082D9" }, // purple
  { base: "#FFE156", band: "#D4BB3A" }, // yellow
  { base: "#7FDBFF", band: "#5CB8D9" }, // sky blue
  { base: "#FF6F69", band: "#D94E48" }, // coral
];

// ─── Helpers ────────────────────────────────────────────────────

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickRandomExcluding<T>(arr: T[], exclude: T): T {
  let item: T;
  do {
    item = pickRandom(arr);
  } while (item === exclude && arr.length > 1);
  return item;
}

interface EggData {
  id: number;
  color: (typeof EGG_COLORS)[0];
  surprise: SurpriseItem;
}

function createEgg(id: number, excludeSurprise?: SurpriseItem): EggData {
  return {
    id,
    color: pickRandom(EGG_COLORS),
    surprise: excludeSurprise
      ? pickRandomExcluding(ALL_ITEMS, excludeSurprise)
      : pickRandom(ALL_ITEMS),
  };
}

const EGG_COUNT = 8;
let nextId = EGG_COUNT;

function createInitialEggs(): EggData[] {
  return Array.from({ length: EGG_COUNT }, (_, i) => createEgg(i));
}

// ─── Egg stage types ────────────────────────────────────────────

type EggStage = "idle" | "shaking" | "cracking" | "revealed";

// ─── Component ──────────────────────────────────────────────────

export default function SurpriseEggsGame({ onBack }: { onBack: () => void }) {
  const [eggs, setEggs] = useState<EggData[]>(createInitialEggs);
  const [stages, setStages] = useState<Record<number, EggStage>>({});
  const busyRef = useRef<Set<number>>(new Set());
  const { trigger: triggerCelebration, overlays: celebrationOverlays } = useCelebration();

  const setStage = useCallback((eggId: number, stage: EggStage) => {
    setStages((prev) => ({ ...prev, [eggId]: stage }));
  }, []);

  const handleTap = useCallback(
    (e: React.MouseEvent | React.TouchEvent, egg: EggData) => {
      if (busyRef.current.has(egg.id)) return;
      busyRef.current.add(egg.id);

      // Stage 1: shake vigorously
      setStage(egg.id, "shaking");

      setTimeout(() => {
        // Stage 2: crack open
        setStage(egg.id, "cracking");
        createParticleBurst(e);
        {
          const clientX = "touches" in e ? e.changedTouches[0].clientX : e.clientX;
          const clientY = "touches" in e ? e.changedTouches[0].clientY : e.clientY;
          triggerCelebration("confetti", clientX, clientY);
        }

        setTimeout(() => {
          // Stage 3: reveal surprise
          setStage(egg.id, "revealed");
          speak(egg.surprise.phrase);

          // After 2 seconds, reset with a new egg
          setTimeout(() => {
            const newEgg = createEgg(++nextId, egg.surprise);
            setEggs((prev) =>
              prev.map((eg) => (eg.id === egg.id ? newEgg : eg))
            );
            setStages((prev) => {
              const next = { ...prev };
              delete next[egg.id];
              return next;
            });
            busyRef.current.delete(egg.id);
          }, 2000);
        }, 400);
      }, 300);
    },
    [setStage]
  );

  const getStage = (eggId: number): EggStage => stages[eggId] ?? "idle";

  return (
    <div className="eggs-screen">
      {celebrationOverlays}
      <button className="back-btn" onClick={onBack}>
        &#8592;
      </button>
      <h1 className="eggs-title">Surprise Eggs!</h1>

      <div className="eggs-grid">
        {eggs.map((egg) => {
          const stage = getStage(egg.id);
          return (
            <div
              key={egg.id}
              className="egg-slot"
              onClick={(e) => handleTap(e, egg)}
              onTouchEnd={(e) => {
                // Prevent double-fire on touch devices
                e.preventDefault();
                handleTap(e, egg);
              }}
            >
              {stage === "idle" && <IdleEgg egg={egg} />}
              {stage === "shaking" && <ShakingEgg egg={egg} />}
              {stage === "cracking" && <CrackingEgg egg={egg} />}
              {stage === "revealed" && <RevealedSurprise egg={egg} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────

function EggShine() {
  return <div className="egg-shine" />;
}

function IdleEgg({ egg }: { egg: EggData }) {
  return (
    <div
      className="egg egg-wobble egg-appear"
      style={{
        backgroundColor: egg.color.base,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "10%",
          right: "10%",
          height: "18%",
          borderRadius: "50%",
          backgroundColor: egg.color.band,
          opacity: 0.5,
        }}
      />
      <EggShine />
    </div>
  );
}

function ShakingEgg({ egg }: { egg: EggData }) {
  return (
    <div
      className="egg egg-shaking"
      style={{ backgroundColor: egg.color.base }}
    >
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "10%",
          right: "10%",
          height: "18%",
          borderRadius: "50%",
          backgroundColor: egg.color.band,
          opacity: 0.5,
        }}
      />
      <div className="egg-crack-line" />
      <EggShine />
    </div>
  );
}

function CrackingEgg({ egg }: { egg: EggData }) {
  return (
    <>
      <div
        className="egg-half egg-half-left"
        style={{ backgroundColor: egg.color.base }}
      >
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "10%",
            right: "10%",
            height: "18%",
            borderRadius: "50%",
            backgroundColor: egg.color.band,
            opacity: 0.5,
          }}
        />
      </div>
      <div
        className="egg-half egg-half-right"
        style={{ backgroundColor: egg.color.base }}
      >
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "10%",
            right: "10%",
            height: "18%",
            borderRadius: "50%",
            backgroundColor: egg.color.band,
            opacity: 0.5,
          }}
        />
      </div>
      <ConfettiStars />
    </>
  );
}

function RevealedSurprise({ egg }: { egg: EggData }) {
  return (
    <div className="surprise-reveal">
      <span className="surprise-emoji">{egg.surprise.emoji}</span>
      <span className="surprise-name">{egg.surprise.name}</span>
    </div>
  );
}

function ConfettiStars() {
  const confetti = useRef(
    Array.from({ length: 8 }, (_, i) => ({
      emoji: pickRandom(["✨", "⭐", "🌟", "🎉", "🎊", "💫"]),
      x: Math.cos((Math.PI * 2 * i) / 8) * 60,
      y: Math.sin((Math.PI * 2 * i) / 8) * 60 - 20,
      rot: Math.random() * 360,
      delay: i * 40,
    }))
  ).current;

  return (
    <>
      {confetti.map((c, i) => (
        <span
          key={i}
          className="egg-confetti"
          style={
            {
              left: `calc(50% + ${c.x}px)`,
              top: `calc(50% + ${c.y}px)`,
              "--rot": `${c.rot}deg`,
              animationDelay: `${c.delay}ms`,
            } as React.CSSProperties
          }
        >
          {c.emoji}
        </span>
      ))}
    </>
  );
}
