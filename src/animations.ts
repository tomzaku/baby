// Creates a burst of colorful particles from the tap point
export function createParticleBurst(e: React.MouseEvent | React.TouchEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  const emojis = ["✨", "⭐", "🌟", "💫", "🎉", "🎊", "❤️", "💛", "💚", "💜", "🧡", "💙"];
  const count = 10 + Math.floor(Math.random() * 6);

  for (let i = 0; i < count; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const distance = 60 + Math.random() * 100;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const rotation = Math.random() * 720 - 360;
    const scale = 0.6 + Math.random() * 0.8;
    const duration = 600 + Math.random() * 400;

    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.fontSize = `${20 + Math.random() * 16}px`;
    particle.style.setProperty("--dx", `${dx}px`);
    particle.style.setProperty("--dy", `${dy}px`);
    particle.style.setProperty("--rot", `${rotation}deg`);
    particle.style.setProperty("--scale", `${scale}`);
    particle.style.animationDuration = `${duration}ms`;

    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), duration);
  }
}

// Adds a ripple ring expanding from the element
export function createRipple(e: React.MouseEvent | React.TouchEvent) {
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const ripple = document.createElement("div");
  ripple.className = "ripple-ring";
  ripple.style.left = `${rect.left + rect.width / 2}px`;
  ripple.style.top = `${rect.top + rect.height / 2}px`;
  ripple.style.width = `${rect.width}px`;
  ripple.style.height = `${rect.height}px`;
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

// Random wiggle class for variety
const BOUNCE_CLASSES = ["bounce-pop", "bounce-wiggle", "bounce-jelly", "bounce-spin"];

export function triggerBounce(el: HTMLElement) {
  const cls = BOUNCE_CLASSES[Math.floor(Math.random() * BOUNCE_CLASSES.length)];
  el.classList.remove(...BOUNCE_CLASSES);
  // Force reflow
  void el.offsetWidth;
  el.classList.add(cls);
  el.addEventListener("animationend", () => el.classList.remove(cls), { once: true });
}

// Combine all effects
export function playTapEffect(e: React.MouseEvent | React.TouchEvent) {
  triggerBounce(e.currentTarget as HTMLElement);
  createParticleBurst(e);
  createRipple(e);
}
