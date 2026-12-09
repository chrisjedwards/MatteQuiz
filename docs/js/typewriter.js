// Typewriter effect. A token cancels any running animation when a new one starts,
// so fast answers never leave two loops writing into the same element.

let typingToken = 0;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function typeText(el, text, speed = 50) {
  const token = ++typingToken;
  el.textContent = "";
  el.classList.add("typing");

  if (reducedMotion) {
    el.textContent = text;
    el.classList.remove("typing");
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    let i = 0;
    const tick = () => {
      if (token !== typingToken) return resolve(false); // cancelled
      el.textContent = text.slice(0, ++i);
      if (i < text.length) {
        const pause = /[?!.,=]/.test(text[i - 1]) ? speed * 4 : speed;
        setTimeout(tick, pause + Math.random() * 20);
      } else {
        el.classList.remove("typing");
        resolve(true);
      }
    };
    tick();
  });
}

export function skipTyping(el, text) {
  typingToken++;
  el.textContent = text;
  el.classList.remove("typing");
}
