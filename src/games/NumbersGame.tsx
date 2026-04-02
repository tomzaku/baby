import { speak } from "../speak";
import { playTapEffect } from "../animations";

const NUMBERS = [
  { value: 1, word: "One", dots: "\u{1F534}" },
  { value: 2, word: "Two", dots: "\u{1F534}\u{1F534}" },
  { value: 3, word: "Three", dots: "\u{1F534}\u{1F534}\u{1F534}" },
  { value: 4, word: "Four", dots: "\u{1F7E0}\u{1F7E0}\u{1F7E0}\u{1F7E0}" },
  { value: 5, word: "Five", dots: "\u{1F7E1}\u{1F7E1}\u{1F7E1}\u{1F7E1}\u{1F7E1}" },
  { value: 6, word: "Six", dots: "\u{1F7E2}\u{1F7E2}\u{1F7E2}\u{1F7E2}\u{1F7E2}\u{1F7E2}" },
  { value: 7, word: "Seven", dots: "\u{1F535}\u{1F535}\u{1F535}\u{1F535}\u{1F535}\u{1F535}\u{1F535}" },
  { value: 8, word: "Eight", dots: "\u{1F7E3}\u{1F7E3}\u{1F7E3}\u{1F7E3}\u{1F7E3}\u{1F7E3}\u{1F7E3}\u{1F7E3}" },
  { value: 9, word: "Nine", dots: "\u{1F7E4}\u{1F7E4}\u{1F7E4}\u{1F7E4}\u{1F7E4}\u{1F7E4}\u{1F7E4}\u{1F7E4}\u{1F7E4}" },
  { value: 10, word: "Ten", dots: "\u{26AA}\u{26AA}\u{26AA}\u{26AA}\u{26AA}\u{26AA}\u{26AA}\u{26AA}\u{26AA}\u{26AA}" },
];

const BG_COLORS = [
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#14B8A6",
  "#3B82F6", "#6366F1", "#A855F7", "#EC4899", "#F43F5E",
];

export default function NumbersGame({ onBack }: { onBack: () => void }) {
  return (
    <div className="game-screen">
      <button className="back-btn" onClick={onBack}>&#8592;</button>
      <h1 className="game-title">Numbers</h1>
      <div className="grid">
        {NUMBERS.map((n, i) => (
          <button
            key={n.value}
            className="number-card"
            style={{ backgroundColor: BG_COLORS[i] }}
            onClick={(e) => { playTapEffect(e); speak(`${n.value}. ${n.word}`); }}
          >
            <span className="number-big">{n.value}</span>
            <span className="number-word">{n.word}</span>
            <span className="number-dots">{n.dots}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
