# FE-05 — Accessible Component Fundamentals

## Hand-built components

The playground contains three React and TypeScript components built without a component library:

- `ModalDialog.tsx`
- `AccessibleTabs.tsx`
- `Disclosure.tsx`

The demo is available at `/playground`.

## What shadcn/ui handled that my implementation missed

### 1. Dialog focus and overlay management

My hand-built modal manually creates a list of focusable elements, handles Tab and Shift+Tab, closes on Escape, restores focus, and locks body scrolling. It renders directly inside the page rather than using a portal.

The generated shadcn Dialog composes Base UI Root, Trigger, Portal, Backdrop, Popup, Close, Title, and Description primitives. Base UI provides more complete modal behaviour, including focus containment, scroll locking, outside-interaction handling, and focus management. This reduces the amount of fragile focus logic that I must maintain myself.

### 2. Tabs keyboard and state support

My hand-built tabs maintain an active array index and manually implement Left/Right arrows, Home, and End. They only support horizontal orientation and do not provide disabled-tab behaviour or configurable manual activation.

The generated shadcn Tabs wraps Base UI Root, List, Tab, and Panel primitives. It provides richer state handling and supports features such as orientation, disabled tabs, and activation behaviour. The wrapper also supplies consistent focus styling and state-based styling hooks.

### 3. Composition and styling

My components combine behaviour and styling in their own files. shadcn separates dialog parts such as Header, Footer, Title, Description, Overlay, and Content. Its generated classes provide reusable visual states, responsive layout, and focus indicators.

## Manual correction found during source review

I found an issue in the generated `tabs.tsx`: the wrapper destructured `orientation` from its props and used it for `data-orientation`, but did not forward the value to `TabsPrimitive.Root`.

This meant the visual orientation could change without updating the primitive's internal keyboard-navigation orientation. I manually forwarded `orientation={orientation}` to the Base UI root.

This is why generated source must be read and reviewed instead of accepted without inspection.

## Disclosure

The hand-built disclosure uses a native button with `aria-expanded` and `aria-controls`. Native button behaviour already supports Enter and Space, so a separate keyboard handler is unnecessary.

## Keyboard test checklist

- Modal: initial focus, Tab, Shift+Tab, Escape, close button, and focus restoration.
- Tabs: Left/Right arrows, Home, End, Enter, Space, and selected-panel updates.
- Disclosure: Enter and Space expand and collapse the panel.

## Conclusion

Building the components manually helped me understand their ARIA relationships and keyboard behaviour. Comparing them with shadcn showed the value of mature primitives for focus management, state handling, and reusable composition. I also learned that generated source still needs review, because the orientation-forwarding issue would have been easy to miss.
