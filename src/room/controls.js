/** Keyboard, mouse (pointer lock or drag) and touch, reduced to one input state. */
const KEYS = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'run', ShiftRight: 'run', KeyC: 'crouch', Space: 'jump',
};

export function createControls(canvas, { onLook, onKey, onPrimary, onLock, isWalking }) {
  const held = new Set();
  const stick = { x: 0, z: 0 };
  let drag = null;
  let joy = null;
  const ac = new AbortController();
  const on = (el, type, fn, opts = {}) => el.addEventListener(type, fn, { signal: ac.signal, ...opts });
  const locked = () => document.pointerLockElement === canvas;

  on(window, 'keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // Let focused HUD buttons and links keep Enter and Space.
    const onWidget = e.target instanceof Element && e.target.closest('button, a');
    if (onWidget && (e.code === 'Space' || e.code === 'Enter')) return;
    if (!e.repeat && onKey(e.code)) {
      e.preventDefault();
      return;
    }
    if (KEYS[e.code] && isWalking()) {
      held.add(KEYS[e.code]);
      e.preventDefault();
    }
  });
  on(window, 'keyup', (e) => held.delete(KEYS[e.code]));
  on(window, 'blur', () => held.clear());
  on(document, 'pointerlockchange', () => onLock(locked()));

  on(canvas, 'pointerdown', (e) => {
    if (!isWalking()) return;
    if (e.pointerType === 'touch') {
      canvas.setPointerCapture(e.pointerId);
      if (e.clientX < window.innerWidth * 0.45 && !joy) joy = { id: e.pointerId, x: e.clientX, y: e.clientY };
      else drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
      return;
    }
    if (locked()) {
      onPrimary();
      return;
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    api.lock();
  });
  on(window, 'pointermove', (e) => {
    if (locked()) {
      onLook(e.movementX * 0.0021, e.movementY * 0.0021);
      return;
    }
    if (joy?.id === e.pointerId) {
      const dx = (e.clientX - joy.x) / 56;
      const dy = (e.clientY - joy.y) / 56;
      const len = Math.max(1, Math.hypot(dx, dy));
      stick.x = dx / len;
      stick.z = -dy / len;
    } else if (drag?.id === e.pointerId) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      const k = e.pointerType === 'touch' ? 0.0052 : 0.0036;
      onLook(-dx * k, -dy * k);
    }
  });
  const end = (e) => {
    if (joy?.id === e.pointerId) {
      joy = null;
      stick.x = 0;
      stick.z = 0;
    }
    if (drag?.id === e.pointerId) {
      if (e.pointerType === 'touch' && drag.moved < 8 && e.type === 'pointerup') onPrimary();
      drag = null;
    }
  };
  on(window, 'pointerup', end);
  on(window, 'pointercancel', end);

  const api = {
    lock() {
      // Embedded pages may refuse; dragging still looks around.
      try {
        canvas.requestPointerLock?.()?.catch?.(() => {});
      } catch { /* unsupported */ }
    },
    unlock() {
      if (locked()) document.exitPointerLock();
    },
    release() {
      held.clear();
      stick.x = 0;
      stick.z = 0;
      joy = null;
      drag = null;
    },
    read() {
      const x = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0) + stick.x;
      const z = (held.has('up') ? 1 : 0) - (held.has('down') ? 1 : 0) + stick.z;
      return {
        x, z,
        run: held.has('run') || Math.hypot(stick.x, stick.z) > 0.96,
        crouch: held.has('crouch'),
        jump: held.has('jump'),
      };
    },
    dispose() {
      api.unlock();
      ac.abort();
    },
  };
  return api;
}
