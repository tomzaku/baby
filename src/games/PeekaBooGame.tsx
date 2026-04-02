import { useState, useCallback, useRef } from "react";
import { speak } from "../speak";
import { createParticleBurst } from "../animations";
import { useCelebration } from "../LottieEffects";
import "./PeekaBooGame.css";

interface HiddenItem {
  emoji: string;
  name: string;
}

const ANIMALS: HiddenItem[] = [
  { emoji: "🐱", name: "Cat" },
  { emoji: "🐶", name: "Dog" },
  { emoji: "🐮", name: "Cow" },
  { emoji: "🦁", name: "Lion" },
  { emoji: "🐷", name: "Pig" },
  { emoji: "🐸", name: "Frog" },
  { emoji: "🦋", name: "Butterfly" },
  { emoji: "🐙", name: "Octopus" },
  { emoji: "🦄", name: "Unicorn" },
  { emoji: "🐼", name: "Panda" },
  { emoji: "🐧", name: "Penguin" },
  { emoji: "🦊", name: "Fox" },
];

const SHAPES: HiddenItem[] = [
  { emoji: "⭐", name: "Star" },
  { emoji: "❤️", name: "Heart" },
  { emoji: "🌙", name: "Moon" },
  { emoji: "☀️", name: "Sun" },
  { emoji: "🌈", name: "Rainbow" },
];

const FOOD: HiddenItem[] = [
  { emoji: "🍎", name: "Apple" },
  { emoji: "🍌", name: "Banana" },
  { emoji: "🍓", name: "Strawberry" },
  { emoji: "🍊", name: "Orange" },
];

const ALL_ITEMS: HiddenItem[] = [...ANIMALS, ...SHAPES, ...FOOD];

interface CoverDesign {
  icon: string;
  background: string;
}

const COVER_DESIGNS: CoverDesign[] = [
  { icon: "☁️", background: "linear-gradient(135deg, #FF9AD2 0%, #FFB6D9 50%, #FFC8E1 100%)" },
  { icon: "☁️", background: "linear-gradient(135deg, #7EC8E3 0%, #97D4EC 50%, #B0E0F5 100%)" },
  { icon: "☁️", background: "linear-gradient(135deg, #7ED47E 0%, #98E098 50%, #B2ECB2 100%)" },
  { icon: "☁️", background: "linear-gradient(135deg, #C47EE3 0%, #D298EC 50%, #E0B2F5 100%)" },
  { icon: "☁️", background: "linear-gradient(135deg, #FFB347 0%, #FFC570 50%, #FFD798 100%)" },
  { icon: "☁️", background: "linear-gradient(135deg, #FFE066 0%, #FFE88A 50%, #FFF0AD 100%)" },
];

const CARD_COUNT = 6;

type CardState = "covered" | "revealing" | "revealed" | "returning";

interface CardData {
  item: HiddenItem;
  cover: CoverDesign;
  state: CardState;
}

function pickRandom<T>(arr: T[], exclude?: T[]): T {
  const pool = exclude ? arr.filter((x) => !exclude.includes(x)) : arr;
  const source = pool.length > 0 ? pool : arr;
  return source[Math.floor(Math.random() * source.length)];
}

function generateCards(previousItems?: HiddenItem[]): CardData[] {
  const usedItems: HiddenItem[] = [];
  return Array.from({ length: CARD_COUNT }, (_, i) => {
    const item = pickRandom(ALL_ITEMS, [...usedItems, ...(previousItems ?? [])]);
    usedItems.push(item);
    return {
      item,
      cover: COVER_DESIGNS[i % COVER_DESIGNS.length],
      state: "covered" as CardState,
    };
  });
}

export default function PeekaBooGame({ onBack }: { onBack: () => void }) {
  const [cards, setCards] = useState<CardData[]>(() => generateCards());
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const { trigger: triggerCelebration, overlays: celebrationOverlays } = useCelebration();

  const handleTap = useCallback(
    (e: React.MouseEvent, index: number) => {
      const card = cards[index];
      if (card.state !== "covered") return;

      // Reveal the card
      setCards((prev) =>
        prev.map((c, i) => (i === index ? { ...c, state: "revealing" } : c))
      );

      // Fire particles and speech
      createParticleBurst(e);
      triggerCelebration("stars", e.clientX, e.clientY);
      speak(`Peek-a-boo! It's a ${card.item.name}!`);

      // After a short delay, mark as fully revealed
      const revealTimer = setTimeout(() => {
        setCards((prev) =>
          prev.map((c, i) => (i === index ? { ...c, state: "revealed" } : c))
        );
      }, 500);

      // After 2.5s, start returning cover with a new item
      const returnTimer = setTimeout(() => {
        const newItem = pickRandom(ALL_ITEMS, [card.item]);
        const newCover = pickRandom(COVER_DESIGNS);
        setCards((prev) =>
          prev.map((c, i) =>
            i === index
              ? { item: newItem, cover: newCover, state: "returning" }
              : c
          )
        );
      }, 2800);

      // After return animation completes, reset to covered
      const coveredTimer = setTimeout(() => {
        setCards((prev) =>
          prev.map((c, i) => (i === index ? { ...c, state: "covered" } : c))
        );
        timersRef.current.delete(index);
      }, 3400);

      // Store timers for cleanup
      timersRef.current.set(index, coveredTimer);

      return () => {
        clearTimeout(revealTimer);
        clearTimeout(returnTimer);
        clearTimeout(coveredTimer);
      };
    },
    [cards]
  );

  return (
    <div className="peekaboo-screen">
      {celebrationOverlays}
      <button className="back-btn" onClick={onBack}>
        &#8592;
      </button>
      <div className="peekaboo-grid">
        {cards.map((card, i) => (
          <div
            key={i}
            className={`peekaboo-card${card.state === "revealing" ? " revealing" : ""}`}
            onClick={(e) => handleTap(e, i)}
          >
            {/* Hidden item underneath */}
            <div className="peekaboo-item">
              <span
                className={`peekaboo-item-emoji${
                  card.state === "revealing" || card.state === "revealed"
                    ? " pop-in"
                    : ""
                }`}
              >
                {card.item.emoji}
              </span>
              <span
                className={`peekaboo-item-label${
                  card.state === "revealing" || card.state === "revealed"
                    ? " pop-in"
                    : ""
                }`}
              >
                {card.item.name}
              </span>
            </div>

            {/* Cover on top */}
            <div
              className={`peekaboo-cover ${card.state === "covered" ? "covered" : ""}${
                card.state === "revealing" || card.state === "revealed"
                  ? " revealed"
                  : ""
              }${card.state === "returning" ? " returning" : ""}`}
              style={{
                background: card.cover.background,
                animationDelay:
                  card.state === "covered" ? `${i * 0.35}s` : undefined,
              }}
            >
              <span className="peekaboo-cover-icon">{card.cover.icon}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
