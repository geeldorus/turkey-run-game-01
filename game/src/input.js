// Giblet's Great Escape — keyboard, mouse and touch input.
// One clear job: turn raw events into the game's three verbs (jump,
// slide, confirm) plus pause and mute, and remember what was pressed
// this frame so the loop can answer at once.

/** Keys that jump. Space is the big one; arrows and W work too. */
const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
/** Keys that slide / duck. */
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
/** Keys that confirm on menus and restart on end screens. */
const CONFIRM_KEYS = new Set(['Enter', 'Space']);

export function createInput(canvas) {
  const input = {
    /** Held right now. */
    jumpHeld: false,
    slideHeld: false,
    /** True only on the frame the key went down. */
    jumpPressed: false,
    slidePressed: false,
    confirmPressed: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    /** Touch: where the finger went down, for tap vs swipe-down. */
    touchStartY: null,
    /** Call at the end of each frame: edge triggers live one frame only. */
    endFrame() {
      input.jumpPressed = false;
      input.slidePressed = false;
      input.confirmPressed = false;
      input.pausePressed = false;
      input.mutePressed = false;
      input.restartPressed = false;
    },
  };

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) input.jumpPressed = true;
      input.jumpHeld = true;
      event.preventDefault();
    } else if (SLIDE_KEYS.has(event.code)) {
      if (!event.repeat) input.slidePressed = true;
      input.slideHeld = true;
      event.preventDefault();
    } else if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) input.confirmPressed = true;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) input.pausePressed = true;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) input.mutePressed = true;
    } else if (event.code === 'KeyR') {
      if (!event.repeat) input.restartPressed = true;
    }
  }

  function onKeyUp(event) {
    if (JUMP_KEYS.has(event.code)) input.jumpHeld = false;
    if (SLIDE_KEYS.has(event.code)) input.slideHeld = false;
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const y = event.clientY - rect.top;
    input.touchStartY = y;
    // A tap high on the screen jumps; a tap low slides. Either tap also
    // confirms, so menus and end screens answer to a touch.
    if (y < rect.height * 0.55) {
      input.jumpPressed = true;
      input.jumpHeld = true;
    } else {
      input.slidePressed = true;
      input.slideHeld = true;
    }
    input.confirmPressed = true;
    event.preventDefault();
  }

  function onPointerUp(event) {
    input.jumpHeld = false;
    input.slideHeld = false;
    input.touchStartY = null;
    event.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  return input;
}
