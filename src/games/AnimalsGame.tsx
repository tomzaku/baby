import { speak } from "../speak";
import { playTapEffect } from "../animations";

const ANIMALS = [
  { name: "Cat", emoji: "\u{1F431}", sound: "Meow" },
  { name: "Dog", emoji: "\u{1F436}", sound: "Woof" },
  { name: "Cow", emoji: "\u{1F42E}", sound: "Moo" },
  { name: "Duck", emoji: "\u{1F986}", sound: "Quack" },
  { name: "Pig", emoji: "\u{1F437}", sound: "Oink" },
  { name: "Sheep", emoji: "\u{1F411}", sound: "Baa" },
  { name: "Horse", emoji: "\u{1F434}", sound: "Neigh" },
  { name: "Chicken", emoji: "\u{1F414}", sound: "Cluck" },
  { name: "Lion", emoji: "\u{1F981}", sound: "Roar" },
  { name: "Monkey", emoji: "\u{1F435}", sound: "Ooh ooh" },
  { name: "Bird", emoji: "\u{1F426}", sound: "Tweet" },
  { name: "Fish", emoji: "\u{1F41F}", sound: "Blub" },
];

export default function AnimalsGame({ onBack }: { onBack: () => void }) {
  const handleTap = (e: React.MouseEvent, animal: (typeof ANIMALS)[0]) => {
    playTapEffect(e);
    speak(`${animal.name}! The ${animal.name} says ${animal.sound}!`);
  };

  return (
    <div className="game-screen">
      <button className="back-btn" onClick={onBack}>&#8592;</button>
      <h1 className="game-title">Animals</h1>
      <div className="grid">
        {ANIMALS.map((a) => (
          <button
            key={a.name}
            className="game-card"
            onClick={(e) => handleTap(e, a)}
          >
            <span className="card-emoji">{a.emoji}</span>
            <span className="card-label">{a.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
