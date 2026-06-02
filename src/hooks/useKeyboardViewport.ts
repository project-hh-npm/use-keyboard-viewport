import { useCallback, useEffect, useRef, useState } from 'react';
import { getKeyboardOffset } from '../utils/getKeyboardOffset';

export interface UseKeyboardViewportOptions {
  /**
   * Minimum offset (px) to be treated as a real keyboard, not noise from
   * the iOS Safari address-bar collapsing/expanding (~50-70px).
   * @default 100
   */
  threshold?: number;
  /**
   * When true, no event listeners are registered and the hook always returns
   * { keyboardHeight: 0, isKeyboardOpen: false }.
   * Used internally by KeyboardViewportProvider to avoid duplicate listeners.
   * @default false
   */
  disabled?: boolean;
}

export interface KeyboardViewportState {
  /**
   * How many px the keyboard is covering the bottom of the screen.
   * 0 when keyboard is closed.
   */
  keyboardHeight: number;
  /** true when keyboardHeight > 0 */
  isKeyboardOpen: boolean;
}

/**
 * Tracks the virtual keyboard height using the Visual Viewport API.
 *
 * Handles:
 * - iOS Safari  : visualViewport resize + scroll events + requestAnimationFrame timing
 * - Android Chrome : visualViewport resize events
 * - SSR         : safely returns { keyboardHeight: 0, isKeyboardOpen: false }
 * - Old browsers (no visualViewport): graceful fallback via window resize
 *
 * Address-bar noise filtering:
 *   On iOS Safari, collapsing/expanding the address bar changes visualViewport.height
 *   by ~50-70px. The `threshold` option (default: 100) filters this out so only
 *   real keyboard events trigger state updates.
 *
 * @example
 * ```tsx
 * const { keyboardHeight } = useKeyboardViewport();
 *
 * <button
 *   style={{
 *     position: 'fixed',
 *     bottom: 0,
 *     transform: `translateY(-${keyboardHeight}px)`,
 *     transition: 'transform 280ms cubic-bezier(0.33, 1, 0.68, 1)',
 *   }}
 * >
 *   Submit
 * </button>
 * ```
 */
export function useKeyboardViewport(
  options: UseKeyboardViewportOptions = {},
): KeyboardViewportState {
  const { threshold = 100, disabled = false } = options;

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const rafRef = useRef<number | undefined>(undefined);

  const update = useCallback(() => {
    // Cancel any pending rAF to debounce rapid-fire events (iOS fires both
    // resize + scroll in quick succession)
    if (rafRef.current !== undefined) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      const raw = getKeyboardOffset();
      // Filter address-bar noise: treat small offsets (<threshold) as 0
      setKeyboardHeight(raw >= threshold ? raw : 0);
    });
  }, [threshold]);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') return;

    const vv = window.visualViewport;

    if (!vv) {
      // Graceful fallback for browsers without VisualViewport API (IE, old Safari)
      window.addEventListener('resize', update);
      return () => {
        window.removeEventListener('resize', update);
      };
    }

    // 'resize' fires when keyboard appears/disappears (all browsers)
    // 'scroll' fires on iOS when user scrolls while keyboard is open,
    //  changing vv.offsetTop — which affects the required translateY offset
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);

    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      if (rafRef.current !== undefined) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [disabled, update]);

  return {
    keyboardHeight,
    isKeyboardOpen: keyboardHeight > 0,
  };
}
