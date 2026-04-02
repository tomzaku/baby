import { speak } from "../speak";
import { playTapEffect } from "../animations";

const SHAPES = [
  { name: "Circle", emoji: "\u{1F534}" },
  { name: "Square", emoji: "\u{1F7E6}" },
  { name: "Triangle", emoji: "\u{1F53A}" },
  { name: "Star", emoji: "\u{2B50}" },
  { name: "Heart", emoji: "\u{2764}\u{FE0F}" },
  { name: "Diamond", emoji: "\u{1F537}" },
  { name: "Moon", emoji: "\u{1F319}" },
  { name: "Sun", emoji: "\u{2600}\u{FE0F}" },
];

export default function ShapesGame({ onBack }: { onBack: () => void }) {
  return (
    <div className="game-screen">
      <button className="back-btn" onClick={onBack}>&#8592;</button>
      <h1 className="game-title">Shapes</h1>
      <div className="grid">
        {SHAPES.map((s) => (
          <button
            key={s.name}
            className="game-card"
            onClick={(e) => { playTapEffect(e); speak(s.name); }}
          >
            <span className="card-emoji">{s.emoji}</span>
            <span className="card-label">{s.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
