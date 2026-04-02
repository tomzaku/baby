import { speak } from "../speak";
import { playTapEffect } from "../animations";

const COLORS = [
  { name: "Red", color: "#EF4444" },
  { name: "Blue", color: "#3B82F6" },
  { name: "Green", color: "#22C55E" },
  { name: "Yellow", color: "#EAB308" },
  { name: "Orange", color: "#F97316" },
  { name: "Purple", color: "#A855F7" },
  { name: "Pink", color: "#EC4899" },
  { name: "Brown", color: "#92400E" },
  { name: "Black", color: "#1F2937" },
  { name: "White", color: "#F9FAFB" },
];

export default function ColorsGame({ onBack }: { onBack: () => void }) {
  const handleTap = (e: React.MouseEvent, name: string) => {
    playTapEffect(e);
    speak(name);
  };

  return (
    <div className="game-screen">
      <button className="back-btn" onClick={onBack}>&#8592;</button>
      <h1 className="game-title">Colors</h1>
      <div className="grid">
        {COLORS.map((c) => (
          <button
            key={c.name}
            className="color-bubble"
            style={{
              backgroundColor: c.color,
              color: c.name === "White" || c.name === "Yellow" ? "#333" : "#fff",
              border: c.name === "White" ? "3px solid #ddd" : "none",
            }}
            onClick={(e) => handleTap(e, c.name)}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
