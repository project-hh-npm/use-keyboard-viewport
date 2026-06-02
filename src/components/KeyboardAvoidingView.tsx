import React, { type CSSProperties, type HTMLAttributes } from 'react';
import { useKeyboardViewportContext } from '../context/KeyboardViewportContext';
import type { UseKeyboardViewportOptions } from '../hooks/useKeyboardViewport';

export interface KeyboardAvoidingViewProps
  extends HTMLAttributes<HTMLDivElement>,
    UseKeyboardViewportOptions {
  /**
   * Transition duration in milliseconds.
   * Default (280ms) matches the iOS keyboard spring animation.
   * @default 280
   */
  duration?: number;
  /**
   * Transition easing.
   * Default matches the iOS keyboard cubic-bezier.
   * @default 'cubic-bezier(0.33, 1, 0.68, 1)'
   */
  easing?: string;
  /**
   * Extra bottom offset in px added on top of the keyboard height.
   * Use this when the element has its own `bottom: N` to preserve the spacing.
   * @default 0
   */
  extraBottom?: number;
}

/**
 * Drop-in wrapper that shifts its children above the virtual keyboard.
 *
 * Designed for `position: fixed; bottom: 0` elements (CTAs, nav bars, FABs).
 * Uses `transform: translateY` for GPU-composited animation — no layout reflow.
 *
 * Works inside or outside `KeyboardViewportProvider`.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <KeyboardAvoidingView style={{ position: 'fixed', bottom: 0, width: '100%' }}>
 *   <button>Submit</button>
 * </KeyboardAvoidingView>
 *
 * // With extra padding
 * <KeyboardAvoidingView
 *   style={{ position: 'fixed', bottom: 16, width: '100%' }}
 *   extraBottom={16}
 * >
 *   <button>Submit</button>
 * </KeyboardAvoidingView>
 * ```
 */
export function KeyboardAvoidingView({
  children,
  style,
  duration = 280,
  easing = 'cubic-bezier(0.33, 1, 0.68, 1)',
  extraBottom = 0,
  threshold,
  disabled,
  ...divProps
}: KeyboardAvoidingViewProps): React.JSX.Element {
  const { keyboardHeight } = useKeyboardViewportContext({ threshold, disabled });

  const totalOffset = keyboardHeight + extraBottom;

  const avoidStyle: CSSProperties = {
    transform: totalOffset > 0 ? `translateY(-${totalOffset}px)` : 'none',
    transition: `transform ${duration}ms ${easing}`,
    willChange: 'transform',
  };

  return (
    <div
      {...divProps}
      style={{
        ...style,
        ...avoidStyle,
      }}
    >
      {children}
    </div>
  );
}
