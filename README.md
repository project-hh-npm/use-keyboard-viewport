# use-keyboard-viewport

React hooks & component for fixing mobile web virtual keyboard overlap with `position: fixed; bottom: 0` elements.

Works on **iOS Safari**, **Android Chrome**, and all modern browsers.

---

## The problem

On mobile browsers, `position: fixed; bottom: 0` buttons stay anchored to the **layout viewport** bottom — which means they end up hidden behind the virtual keyboard when it appears.

```
┌──────────────────┐
│                  │
│   <input />      │
│                  │
├──────────────────┤  ← visual viewport bottom
│  ⌨️ keyboard      │
│                  │
│  [Submit]  ← ❌  │  ← button is here, invisible
└──────────────────┘
```

`use-keyboard-viewport` detects the keyboard height via the [Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API) and shifts your element above it.

---

## Installation

```bash
npm install use-keyboard-viewport
# or
pnpm add use-keyboard-viewport
# or
yarn add use-keyboard-viewport
```

**Peer dependencies**: `react >= 17`

---

## Usage

### 1. `<KeyboardAvoidingView>` — drop-in component

The easiest way. Wrap any `fixed; bottom: 0` element.

```tsx
import { KeyboardAvoidingView } from 'use-keyboard-viewport';

function App() {
  return (
    <KeyboardAvoidingView
      style={{ position: 'fixed', bottom: 0, width: '100%', padding: '16px' }}
    >
      <button>Submit</button>
    </KeyboardAvoidingView>
  );
}
```

### 2. `useKeyboardAvoidStyle` — style hook

When you need direct style control.

```tsx
import { useKeyboardAvoidStyle } from 'use-keyboard-viewport';

function SubmitBar() {
  const { style } = useKeyboardAvoidStyle();

  return (
    <div style={{ position: 'fixed', bottom: 0, width: '100%', ...style }}>
      <button>Submit</button>
    </div>
  );
}
```

### 3. `useKeyboardViewport` — raw hook

When you need just the keyboard height number.

```tsx
import { useKeyboardViewport } from 'use-keyboard-viewport';

function SubmitBar() {
  const { keyboardHeight, isKeyboardOpen } = useKeyboardViewport();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        transform: `translateY(-${keyboardHeight}px)`,
        transition: 'transform 280ms cubic-bezier(0.33, 1, 0.68, 1)',
      }}
    >
      <button>Submit</button>
    </div>
  );
}
```

### 4. `KeyboardViewportProvider` — shared listener (optional)

If multiple components in the same tree consume keyboard state, wrap them in a provider to share a single `visualViewport` listener.

```tsx
import { KeyboardViewportProvider } from 'use-keyboard-viewport';

// _app.tsx or layout.tsx
export default function RootLayout({ children }) {
  return (
    <KeyboardViewportProvider>
      {children}
    </KeyboardViewportProvider>
  );
}
```

---

## API

### `useKeyboardViewport(options?)`

| Option | Type | Default | Description |
|---|---|---|---|
| `threshold` | `number` | `100` | Minimum px offset to register as a keyboard (filters iOS address-bar noise ~50-70px) |
| `disabled` | `boolean` | `false` | Skip listener setup (used internally by provider) |

Returns `{ keyboardHeight: number, isKeyboardOpen: boolean }`.

---

### `useKeyboardAvoidStyle(options?)`

Extends `useKeyboardViewport` options, plus:

| Option | Type | Default | Description |
|---|---|---|---|
| `extraBottom` | `number` | `0` | Extra px added on top of keyboard offset |
| `duration` | `number` | `280` | Transition duration (ms) |
| `easing` | `string` | `'cubic-bezier(0.33, 1, 0.68, 1)'` | Transition easing (matches iOS keyboard) |

Returns `{ style: CSSProperties, keyboardHeight: number, isKeyboardOpen: boolean }`.

---

### `<KeyboardAvoidingView>`

Accepts all `<div>` props plus `useKeyboardAvoidStyle` options (`duration`, `easing`, `extraBottom`, `threshold`).

---

## How it works

```
window.innerHeight − visualViewport.offsetTop − visualViewport.height
```

- `window.innerHeight` — full layout viewport height (doesn't change when keyboard opens)
- `visualViewport.height` — shrinks when the keyboard appears
- `visualViewport.offsetTop` — accounts for iOS scroll-while-keyboard-open behavior

Listens to both `visualViewport` **resize** (keyboard open/close) and **scroll** (iOS scroll offset change) events, wrapped in `requestAnimationFrame` to smooth iOS timing quirks.

### Browser compatibility

| Browser | Strategy |
|---|---|
| iOS Safari 13+ | `visualViewport` resize + scroll + rAF |
| Android Chrome 61+ | `visualViewport` resize |
| Other modern browsers | `visualViewport` resize |
| No `visualViewport` (IE, old Safari) | `window` resize fallback |
| SSR | Returns `0`, no listeners |

---

## License

MIT
