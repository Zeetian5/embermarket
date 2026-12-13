// input.js — mouse and keyboard, translated into game actions.

import { buttons } from './render.js';

export function attachInput(canvas, dispatch) {
  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  canvas.addEventListener('click', (event) => {
    const { x, y } = toLocal(event);
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        dispatch(b.id, b.data);
        return;
      }
    }
  });
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLocal(event);
    let hover = null;
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (b.id === 'card' && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        hover = b.data;
        break;
      }
    }
    dispatch('hover', hover);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') dispatch('keyCard', Number(key) - 1);
    else if (key === 'e' || key === ' ') { event.preventDefault(); dispatch('endTurn'); }
    else if (key === 'tab') { event.preventDefault(); dispatch('cycleTarget'); }
    else if (key === 'd') dispatch('deck');
    else if (key === 'm') dispatch('mute');
    else if (key === 'escape') dispatch('escape');
    else if (key === 'enter') dispatch('enter');
  });
}
