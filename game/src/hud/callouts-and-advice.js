// The loud line under the signboard and the quiet one above the dial.

const fade = (node) => {
  let timer;
  return (text, look, secs) => {
    node.textContent = text;
    node.className = look;
    clearTimeout(timer);
    timer = setTimeout(() => node.classList.add('gone'), secs * 1000);
  };
};

const loud = fade(document.querySelector('#callout')), quiet = fade(document.querySelector('#advice'));

export const callOut = (text, good = false, secs = 1.8) => loud(text, good ? 'good' : '', secs);
export const advise = (text, secs = 7) => quiet(text, '', secs);
export const hush = () => document.querySelectorAll('#callout, #advice').forEach((n) => (n.textContent = ''));
