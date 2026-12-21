# Website design system

The root [`DESIGN.md`](../DESIGN.md) is the visual source of truth for the portfolio, legal pages, and linked project apps. Read it before making UI changes. Implement shared styling with the existing tokens in `styles/site.css` and `styles/unified-theme.css`; don't add a competing palette or theme. Where this repository guide differs from `DESIGN.md`, follow `DESIGN.md`.

## Implementation notes

- Keep the interface light, with the Snow background, Cool Charcoal text, and Indigo reserved for actions and highlights.
- Use Plus Jakarta Sans for UI and body text, and JetBrains Mono for compact technical labels. Do not use a separate serif font.
- Reuse the spacing and radius values from `DESIGN.md`; keep the existing responsive layouts and accessibility behavior.
- Use white text on solid Indigo buttons where needed for contrast. Preserve visible keyboard focus and reduced-motion support.
- Keep success and error colors semantic and limited to status feedback.

## Responsive behavior and accessibility

- Support widths from 320px upward. Use fluid `clamp()` sizing and flexible grids; avoid fixed widths that cause horizontal scrolling.
- At phone widths, stack multi-column content, use compact project cards with a 16:10 preview and title only, allow action rows to wrap, retain touch targets around 44px, and keep navigation in the mobile drawer. At desktop widths, expand navigation and use the existing multi-column layouts.
- Keep color contrast, semantic headings, keyboard access, reduced-motion behavior, and focus indicators. Don't use color alone to convey status.

## Source files

- `styles/site.css`: portfolio home layout and components plus its theme tokens.
- `styles/typography.css`: shared font stacks and type scale.
- `styles/unified-theme.css`: shared subpage and standalone app theme tokens and component refinements.
- `styles/main.css` and `styles/components.css`: shared structural styles used by subpages.
- `apps/*/styles/` and `apps/*/index.html`: app-specific behavior and layout; use shared palette tokens rather than introducing a separate brand theme.
