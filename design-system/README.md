# Website design system

This is the single visual reference for the portfolio, legal pages, and linked project apps. Read it before making UI changes. Implement shared styling with the existing tokens in `styles/site.css` and `styles/unified-theme.css`; don't add a competing palette or theme.

## Identity and palette

Clean, editorial, friendly, and product focused. Use blue, white, and near-black with quiet cool-gray surfaces. Keep the color system restrained and consistent.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg-primary` | `#f7f8fc` | `#11131e` | Page background |
| `--bg-secondary` | `#eef0f8` | `#181b29` | Section bands, controls |
| `--bg-tertiary` | `#e5e8f2` | `#22263a` | Hover and inset surfaces |
| `--surface-card` | `#ffffff` | `#191c2a` | Cards and panels |
| `--surface-elevated` | `#fafbff` | `#202437` | Raised surfaces |
| `--text-primary` | `#171a28` | `#f6f7ff` | Headlines and primary copy |
| `--text-secondary` | `#555b70` | `#c3c8dc` | Body copy |
| `--text-muted` | `#62687c` | `#aeb5cc` | Metadata and hints; maintains readable contrast |
| `--border-subtle` | `#e4e7f0` | `#2b3045` | Dividers and quiet borders |
| `--border-medium` | `#cfd4e3` | `#3a4059` | Inputs and prominent borders |
| `--border-contrast` | `#858ba0` | `#69718c` | Component outlines that need stronger visibility |
| `--accent` | `#5b5ce2` | `#9293ff` | Actions, links, focus, highlights |
| `--accent-hover` | `#4849c3` | `#b0b1ff` | Hover and pressed states |
| `--accent-tint` | `#eff0ff` | `#292b46` | Soft accent fills |

Use `--accent-muted` for translucent focus or hover rings. Use white text on solid accent buttons. Keep success and error colors semantic and limited to status feedback.

## Typography

- **Plus Jakarta Sans**: default UI, body copy, headings, buttons, and navigation.
- **Newsreader**: occasional editorial quotation or short serif accent; never for dense UI.
- **JetBrains Mono**: compact labels, indices, measurements, and technical metadata.
- Existing font stacks and fluid type tokens live in `styles/typography.css`. Use the `--text-*` scale; headings are bold with tight leading and restrained negative tracking. Body text uses relaxed leading.

## Layout and spacing

- Center content with `.container`; maximum width is 1200px for the portfolio and 1200px for shared project pages. Horizontal padding is fluid via `clamp()`.
- Separate major desktop sections with about 3rem of vertical padding; the hero keeps its own taller spacing. Phone spacing follows the responsive `--space-section` token. Use a 4px-based rhythm: 4, 8, 12, 16, 20, 32, 48px.
- Use grid for two-column hero/contact layouts and project galleries; collapse columns at tablet widths. Keep reading lines around 45–65 characters.
- The fixed header is about 72–76px tall. Include that offset in section anchors and page content.

## Components and effects

- **Header/navigation:** translucent page-colored surface, subtle bottom border, 16px backdrop blur. Desktop links are quiet until hover/active; mobile uses the existing drawer and toggle.
- **Buttons:** `.btn` with 46px minimum height, compact horizontal padding, 5–7px corners, medium weight. Primary is high contrast; outline uses a medium border and page surface. Hover lifts by at most 1px and changes color/border.
- **Cards/panels:** white or theme surface, subtle border, 5–12px radius by component, soft cool shadow. Use restrained hover elevation; avoid glow-heavy decoration.
- **Forms:** page-colored input surfaces, medium border, visible accent focus ring, muted placeholder. Keep labels and errors legible.
- **Links:** inherit text color by default; accent on hover or for clear calls to action. Preserve visible keyboard focus (`:focus-visible`).
- Use short transitions (roughly 150–320ms), the existing easing tokens, and honor `prefers-reduced-motion`. Avoid animation that hides content or delays input feedback.
- **Pointer field:** a blue field mixes scattered dots with occasional subtle starbursts: soft small halos and short, faint rays rather than large flares. It uses the theme's darker accent-hover shade in light mode, drifts over page content and cards on touch and pointer devices, forms stronger connections around a mouse pointer, sits below navigation and dialogs, and never intercepts input. Keep text readable and honor reduced-motion preferences.
- **Motion control:** the header effects button turns the particle field, pointer-following glow, card tilt, magnetic buttons, and hover lifts off or on. Save the visitor's choice locally and default to off when reduced motion is requested.
- **Disclosures:** use a circled plus indicator with a subtle pulse while closed; change it to a minus when open. Stop indicator motion when the visitor requests reduced motion. Keep Expertise & Creative Services, About, and Contact expanded on desktop. On phones, collapse each section initially; show About’s short bio in its closed preview and Contact’s “Have something in mind?” heading with a brief invitation. Keep Certifications expanded at all sizes.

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
