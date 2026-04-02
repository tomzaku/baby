import { useState } from "react";
import BubblePopGame from "./games/BubblePopGame";
import SurpriseEggsGame from "./games/SurpriseEggsGame";
import MagicDrawGame from "./games/MagicDrawGame";
import PeekaBooGame from "./games/PeekaBooGame";
import FireworksGame from "./games/FireworksGame";
import ColorsGame from "./games/ColorsGame";
import ShapesGame from "./games/ShapesGame";
import AnimalsGame from "./games/AnimalsGame";
import NumbersGame from "./games/NumbersGame";
import LettersGame from "./games/LettersGame";
import "./App.css";
import "./animations.css";
import { playTapEffect } from "./animations";

type Screen =
  | "home"
  | "bubbles"
  | "eggs"
  | "draw"
  | "peekaboo"
  | "fireworks"
  | "colors"
  | "shapes"
  | "animals"
  | "numbers"
  | "letters";

const MAIN_GAMES: { id: Screen; emoji: string; label: string; bg: string }[] = [
  { id: "bubbles", emoji: "\u{1FAE7}", label: "Bubble Pop", bg: "#3B82F6" },
  { id: "eggs", emoji: "\u{1F95A}", label: "Surprise Eggs", bg: "#F59E0B" },
  { id: "draw", emoji: "\u{1FA84}", label: "Magic Draw", bg: "#A855F7" },
  { id: "peekaboo", emoji: "\u{1F648}", label: "Peek-a-Boo", bg: "#EC4899" },
  { id: "fireworks", emoji: "\u{1F386}", label: "Fireworks", bg: "#1E1B4B" },
];

const MORE_GAMES: { id: Screen; emoji: string; label: string; bg: string }[] = [
  { id: "colors", emoji: "\u{1F308}", label: "Colors", bg: "#EF4444" },
  { id: "shapes", emoji: "\u{1F4D0}", label: "Shapes", bg: "#14B8A6" },
  { id: "animals", emoji: "\u{1F43B}", label: "Animals", bg: "#22C55E" },
  { id: "numbers", emoji: "\u{1F522}", label: "Numbers", bg: "#F97316" },
  { id: "letters", emoji: "\u{1F524}", label: "ABC", bg: "#6366F1" },
];

const GAMES: Record<string, React.FC<{ onBack: () => void }>> = {
  bubbles: BubblePopGame,
  eggs: SurpriseEggsGame,
  draw: MagicDrawGame,
  peekaboo: PeekaBooGame,
  fireworks: FireworksGame,
  colors: ColorsGame,
  shapes: ShapesGame,
  animals: AnimalsGame,
  numbers: NumbersGame,
  letters: LettersGame,
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");

  const GameComponent = screen !== "home" ? GAMES[screen] : null;
  if (GameComponent) {
    return <GameComponent onBack={() => setScreen("home")} />;
  }

  return (
    <div className="home-screen">
      <h1 className="app-title">Baby Learn</h1>
      <p className="app-subtitle">Tap to play!</p>
      <div className="menu-grid">
        {MAIN_GAMES.map((item) => (
          <button
            key={item.id}
            className="menu-card"
            style={{ backgroundColor: item.bg }}
            onClick={(e) => { playTapEffect(e); setScreen(item.id); }}
          >
            <span className="menu-emoji">{item.emoji}</span>
            <span className="menu-label">{item.label}</span>
          </button>
        ))}
      </div>
      <p className="section-label">Learn</p>
      <div className="menu-grid small-grid">
        {MORE_GAMES.map((item) => (
          <button
            key={item.id}
            className="menu-card menu-card-small"
            style={{ backgroundColor: item.bg }}
            onClick={(e) => { playTapEffect(e); setScreen(item.id); }}
          >
            <span className="menu-emoji">{item.emoji}</span>
            <span className="menu-label">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
