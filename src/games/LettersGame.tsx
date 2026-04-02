import { speak } from "../speak";
import { playTapEffect } from "../animations";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const RAINBOW = [
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#14B8A6",
  "#3B82F6", "#6366F1", "#A855F7", "#EC4899", "#F43F5E",
  "#DC2626", "#EA580C", "#CA8A04", "#16A34A", "#0D9488",
  "#2563EB", "#4F46E5", "#9333EA", "#DB2777", "#E11D48",
  "#B91C1C", "#C2410C", "#A16207", "#15803D", "#0F766E",
  "#1D4ED8",
];

const WORDS: Record<string, string> = {
  A: "Apple", B: "Ball", C: "Cat", D: "Dog", E: "Elephant",
  F: "Fish", G: "Grape", H: "Hat", I: "Ice cream", J: "Juice",
  K: "Kite", L: "Lion", M: "Monkey", N: "Nose", O: "Orange",
  P: "Penguin", Q: "Queen", R: "Rabbit", S: "Sun", T: "Tree",
  U: "Umbrella", V: "Violin", W: "Water", X: "Xylophone",
  Y: "Yellow", Z: "Zebra",
};

export default function LettersGame({ onBack }: { onBack: () => void }) {
  return (
    <div className="game-screen">
      <button className="back-btn" onClick={onBack}>&#8592;</button>
      <h1 className="game-title">ABC</h1>
      <div className="grid letters-grid">
        {LETTERS.map((letter, i) => (
          <button
            key={letter}
            className="letter-card"
            style={{ backgroundColor: RAINBOW[i] }}
            onClick={(e) => {
              playTapEffect(e);
              speak(`${letter}! ${letter} is for ${WORDS[letter]}`);
            }}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
}
