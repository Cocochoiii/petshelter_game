// Touch + Mouse unified event helpers
export function getEventPos(e, canvas) {
  const r = canvas.getBoundingClientRect();
  if (e.touches && e.touches.length > 0) {
    return { x: e.touches[0].clientX - r.left, y: e.touches[0].clientY - r.top };
  }
  if (e.changedTouches && e.changedTouches.length > 0) {
    return { x: e.changedTouches[0].clientX - r.left, y: e.changedTouches[0].clientY - r.top };
  }
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

export function addTouchHandlers(canvas, { onDown, onMove, onUp }) {
  const wrap = (fn) => (e) => { e.preventDefault(); fn(e); };
  canvas.addEventListener('touchstart', wrap(onDown), { passive: false });
  canvas.addEventListener('touchmove', wrap(onMove), { passive: false });
  canvas.addEventListener('touchend', wrap(onUp), { passive: false });
  return () => {
    canvas.removeEventListener('touchstart', wrap(onDown));
    canvas.removeEventListener('touchmove', wrap(onMove));
    canvas.removeEventListener('touchend', wrap(onUp));
  };
}

export function isMobile() {
  return window.innerWidth <= 768 || 'ontouchstart' in window;
}
