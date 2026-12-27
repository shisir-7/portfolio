# Website design system

The current portfolio homepage uses `styles/morph-lens.css`, `js/morph-shapes.js`, `js/square-lens.js`, and `js/portfolio-gallery.js`. Shared styling for legal pages and standalone apps lives in `styles/unified-theme.css` and the app-specific style sheets.

## Implementation notes

- Keep the current teal and indigo palette, bold sans-serif type, and compact monospace labels.
- Preserve the responsive project grid, phone-only certificate disclosure, visible keyboard focus, and reduced-motion support.
- Keep success and error colors semantic and limited to status feedback.

## Responsive behavior and accessibility

- Support widths from 320px upward. Use fluid `clamp()` sizing and flexible grids; avoid fixed widths that cause horizontal scrolling.
- At phone widths, stack projects and show certificates inside a disclosure. At desktop widths, keep the full certificate list visible.
- Keep color contrast, semantic headings, keyboard access, reduced-motion behavior, and focus indicators. Don't use color alone to convey status.

## Source files

- `styles/morph-lens.css`: current portfolio layout, theme palettes, responsive project grid, and certificate disclosure.
- `js/morph-shapes.js`: animated organic SVG background shapes.
- `js/square-lens.js`: WebGL square-lens effect on the portrait content.
- `js/portfolio-gallery.js`: project data, Three.js abstract project objects, and certificate list.
- `styles/typography.css`: shared font stacks and type scale.
- `styles/unified-theme.css`: shared subpage and standalone app theme tokens and component refinements.
- `styles/main.css` and `styles/components.css`: shared structural styles used by subpages.
- `apps/*/styles/` and `apps/*/index.html`: app-specific behavior and layout; use shared palette tokens rather than introducing a separate brand theme.
