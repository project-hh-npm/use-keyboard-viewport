import type { CSSProperties } from 'react';
import { useKeyboardViewport, type UseKeyboardViewportOptions } from './useKeyboardViewport';

export interface UseKeyboardAvoidStyleOptions extends UseKeyboardViewportOptions {
  /**
   * Extra bottom spacing to add on top of the keyboard offset (px).
   * Useful when the element already has `bottom: N` and you want to preserve it.
   * @default 0
   */
  extraBottom?: number;
  /**
   * Transition duration in milliseconds.
   * Matches the iOS keyboard animation at 280ms.
   * @default 280
   */
  duration?: number;
  /**
   * Transition easing function.
   * Default matches the iOS keyboard spring animation.
   * @default 'cubic-bezier(0.33, 1, 0.68, 1)'
   */
  easing?: string;
}

export interface KeyboardAvoidStyle {
  /** Apply this to the fixed element's style prop */
  style: CSSProperties;
  keyboardHeight: number;
  isKeyboardOpen: boolean;
}

/**
 * Returns a `style` object to apply to a `position: fixed; bottom: N` element
 * so it stays visible above the virtual keyboard.
 *
 * Uses `transform: translateY` for GPU-composited animation (no layout reflow).
 *
 * @example
 * ```tsx
 * const { style } = useKeyboardAvoidStyle();
 *
 * <div style={{ position: 'fixed', bottom: 16, ...style }}>
 *   <Button>Submit</Button>
 * </div>
 * ```
 */
export function useKeyboardAvoidStyle(
  options: UseKeyboardAvoidStyleOptions = {},
): KeyboardAvoidStyle {
  const {
    extraBottom = 0,
    duration = 280,
    easing = 'cubic-bezier(0.33, 1, 0.68, 1)',
    ...viewportOptions
  } = options;

  const { keyboardHeight, isKeyboardOpen } = useKeyboardViewport(viewportOptions);

  const totalOffset = keyboardHeight + extraBottom;

  const style: CSSProperties = {
    transform: totalOffset > 0 ? `translateY(-${totalOffset}px)` : 'none',
    transition: `transform ${duration}ms ${easing}`,
    willChange: 'transform',
  };

  return { style, keyboardHeight, isKeyboardOpen };
}
