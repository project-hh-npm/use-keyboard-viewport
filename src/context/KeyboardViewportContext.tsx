import React, {
  createContext,
  useContext,
  type ReactNode,
} from 'react';
import {
  useKeyboardViewport,
  type KeyboardViewportState,
  type UseKeyboardViewportOptions,
} from '../hooks/useKeyboardViewport';

const KeyboardViewportContext = createContext<KeyboardViewportState | null>(null);

export interface KeyboardViewportProviderProps extends UseKeyboardViewportOptions {
  children: ReactNode;
}

/**
 * Optional provider that registers a single visualViewport listener
 * and shares the keyboard state across all consuming hooks/components.
 *
 * Use when multiple `useKeyboardViewport` consumers live in the same tree
 * to consolidate into one event listener.
 *
 * @example
 * ```tsx
 * // _app.tsx or layout.tsx
 * <KeyboardViewportProvider>
 *   <App />
 * </KeyboardViewportProvider>
 * ```
 */
export function KeyboardViewportProvider({
  children,
  ...options
}: KeyboardViewportProviderProps): React.JSX.Element {
  const state = useKeyboardViewport(options);

  return (
    <KeyboardViewportContext.Provider value={state}>
      {children}
    </KeyboardViewportContext.Provider>
  );
}

/**
 * Returns keyboard state.
 *
 * - Inside `KeyboardViewportProvider`: reads from shared context (no extra listener).
 * - Outside provider: creates its own listener (same as calling `useKeyboardViewport` directly).
 */
export function useKeyboardViewportContext(
  fallbackOptions?: UseKeyboardViewportOptions,
): KeyboardViewportState {
  const ctx = useContext(KeyboardViewportContext);

  // When inside a provider, disable the own listener to avoid duplicates.
  // When outside, act as a standalone hook.
  const ownState = useKeyboardViewport({
    ...fallbackOptions,
    disabled: ctx !== null,
  });

  return ctx ?? ownState;
}
