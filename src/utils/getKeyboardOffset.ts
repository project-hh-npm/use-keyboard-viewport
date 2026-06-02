/**
 * Calculates how many pixels the virtual keyboard is covering at the bottom of the screen.
 *
 * Formula: window.innerHeight - visualViewport.offsetTop - visualViewport.height
 *
 * Why offsetTop is included:
 *   On iOS Safari, when the user scrolls while the keyboard is open, the visual viewport
 *   scrolls within the layout viewport, incrementing offsetTop. A fixed;bottom:0 element
 *   is anchored to the layout viewport bottom, so we need to account for this scroll delta
 *   to correctly position the element above the keyboard.
 *
 * Browser compat:
 *   visualViewport is supported in all modern browsers (iOS Safari 13+, Chrome 61+, Firefox 63+).
 *   Falls back to 0 for environments without it (SSR, old browsers).
 */
export function getKeyboardOffset(): number {
  if (typeof window === 'undefined' || !window.visualViewport) {
    return 0;
  }
  const vv = window.visualViewport;
  return Math.max(0, window.innerHeight - vv.offsetTop - vv.height);
}
