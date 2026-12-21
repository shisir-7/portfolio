Use this DESIGN.md as the design system. Save it as DESIGN.md in the project root and follow its tokens and rules on every screen.

---
version: alpha
name: Shisir Acharya
description: "Light interface measured from shisiracharya7.com.np: Plus Jakarta Sans type, indigo accents, tonal surfaces and 5px corners."
colors:
  background: "#F7F8FC"
  surface: "#F7F8FC"
  on-surface: "#171A28"
  on-background: "#171A28"
  on-surface-variant: "#555B70"
  on-surface-muted: "#62687C"
  surface-container-low: "#F7F8FCED"
  surface-container: "#FFFFFFEB"
  surface-container-high: "#FFFFFF"
  surface-container-highest: "#EFEFEF"
  overlay: "#EEF0F899"
  overlay-strong: "#F7F8FCA3"
  outline: "#E4E7F0"
  outline-variant: "#CFD4E3"
  primary: "#5B5CE2"
  on-primary: "#555B70"
  secondary: "#4849C3"
  tertiary: "#E4E5F9"
typography:
  headline-display:
    fontFamily: Plus Jakarta Sans
    fontSize: 121px
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: -0.09em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 69px
    fontWeight: 750
    lineHeight: 1.02
    letterSpacing: -0.075em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 21px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.04em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 17.5px
    fontWeight: 400
    lineHeight: 1.65
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 19px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.04em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0.035em
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.025em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: 650
    lineHeight: 1.2
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.65
    letterSpacing: -0.025em
  code:
    fontFamily: JetBrains Mono
    fontSize: 10.5px
    fontWeight: 650
    lineHeight: 1.65
    letterSpacing: 0.075em
  headline-display-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 62.5px
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: -0.09em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 43px
    fontWeight: 750
    lineHeight: 1.02
    letterSpacing: -0.075em
  headline-md-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.04em
rounded:
  sm: 5px
  md: 7px
  lg: 10px
  xl: 12px
spacing:
  xs: 4px
  sm: 8px
  md: 10.4px
  lg: 25.6px
  xl: 48px
  gutter: 10.4px
  section: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-sm}"
    rounded: 0px
    padding: 7.2px 0px
    height: 35px
  button-primary-hover:
    textColor: "{colors.on-surface}"
  button-secondary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-container-high}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 11.52px 16.8px
    height: 48px
  button-tertiary:
    backgroundColor: "{colors.on-surface}"
    textColor: "{colors.background}"
    typography: "{typography.label-sm}"
    rounded: 4px
    padding: 7.68px 12px
    height: 36px
  button-ghost:
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 11.52px 16.8px
  input-field:
    backgroundColor: "{colors.surface-container-high}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: 11.2px 16px 11.2px 46.4px
  card:
    backgroundColor: "{colors.surface-container-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.xl}"
    padding: 0px
  link:
    textColor: "{colors.primary}"
---

# Shisir Acharya Design System

## Overview

Shisir Acharya describes itself as: “I'm Shisir Acharya from Kapilvastu, Nepal. I design websites and apps, edit videos, and create graphics.” The interface is light, built on **Snow (#F7F8FC)** with **Cool Charcoal (#171A28)** text, and **Indigo (#5B5CE2)** as the main accent.

Type is set in **Plus Jakarta Sans**, with **JetBrains Mono** for code. Headlines run large with tight negative tracking; body text is 17.5px. Depth comes from soft drop shadows. Corners are mostly 5px.

Measured from [shisiracharya7.com.np](https://shisiracharya7.com.np/) on December 20, 2026 at 1440×900 and 390×844 from 257 rendered elements. Values are computed styles from the live page, not the original source files.

## Colors

The palette has 16 roles.

- **Snow (#F7F8FC):** Page background, seen 23 times. Token `background`, CSS `--bg-primary`.
- **Cool Charcoal (#171A28):** Primary text and headings, seen 40 times. Token `on-surface`, CSS `--text-primary`.
- **Blue (#555B70):** Secondary text, seen 51 times. Token `on-surface-variant`, CSS `--text-secondary`.
- **Blue (#62687C):** Muted text and metadata, seen 30 times. Token `on-surface-muted`, CSS `--text-muted`.
- **Snow 93% (#F7F8FCED):** Raised areas one step from the page, seen 1 time. Token `surface-container-low`.
- **White 92% (#FFFFFFEB):** Cards and panels, seen 3 times. Token `surface-container`.
- **White (#FFFFFF):** Hover and pressed fills, seen 15 times. Token `surface-container-high`, CSS `--surface-card`.
- **Mist (#EFEFEF):** Highest raised elements, seen 1 time. Token `surface-container-highest`.
- **Cool Mist 60% (#EEF0F899):** Translucent fill for cards and controls, seen 1 time. Token `overlay`.
- **Snow 64% (#F7F8FCA3):** Stronger translucent fill, seen 1 time. Token `overlay-strong`.
- **Cool Mist (#E4E7F0):** Borders and dividers, seen 38 times. Token `outline`, CSS `--border-subtle`.
- **Light Blue (#CFD4E3):** Secondary dividers, seen 4 times. Token `outline-variant`, CSS `--border-medium`.
- **Indigo (#5B5CE2):** Primary buttons and calls to action, seen 55 times. Token `primary`, CSS `--accent`.
- **Blue (#555B70):** Text and icons on primary. Token `on-primary`.
- **Indigo (#4849C3):** Accent (CSS variable). Token `secondary`.
- **Pale Indigo (#E4E5F9):** Accent (CSS variable). Token `tertiary`.

## Typography

**Plus Jakarta Sans** and **JetBrains Mono** (monospace) share the interface. Fallback stack: `Plus Jakarta Sans, system-ui, -apple-system, BlinkMacSystemFont`. Other loaded fonts: Newsreader.

- **headline-display:** Plus Jakarta Sans 121px at weight 800, line height 0.88, tracking -0.09em (62.5px on mobile). Page title (h1).
- **headline-lg:** Plus Jakarta Sans 69px at weight 750, line height 1.02, tracking -0.075em (43px on mobile). Section headings (h2).
- **headline-md:** Plus Jakarta Sans 21px at weight 700, line height 1.3, tracking -0.04em (17px on mobile). Sub-section headings.
- **body-md:** Plus Jakarta Sans 17.5px at weight 400, line height 1.65. Body text.
- **body-lg:** Plus Jakarta Sans 19px at weight 700, line height 1.2, tracking -0.04em. Lead paragraphs.
- **body-sm:** Plus Jakarta Sans 10px at weight 400, line height 1.65, tracking 0.035em. Secondary and small text.
- **label-lg:** Plus Jakarta Sans 16px at weight 700, line height 1.05, tracking -0.025em. Large buttons and tabs.
- **label-md:** Plus Jakarta Sans 13px at weight 650, line height 1.2. Buttons, navigation and labels.
- **label-sm:** Plus Jakarta Sans 12px at weight 600, line height 1.65, tracking -0.025em. Small labels and badges.
- **code:** JetBrains Mono 10.5px at weight 650, line height 1.65, tracking 0.075em. Code and technical values.

## Layout

Spacing does not follow a strict grid: 37% of measured values are multiples of 4px, so match the measured steps rather than rounding to a grid.

- **Scale:** xs 4px, sm 8px, md 10.4px, lg 25.6px, xl 48px.
- **Sections:** 48px vertical padding between major sections.
- **Gaps:** 10.4px is the most common gap in flex and grid layouts.
- **Breakpoints:** 420px, 767px, 768px, 1039px, 1120px, 1400px.

## Elevation & Depth

Raised elements use soft drop shadows. The most used recipes:

- `rgba(31, 36, 70, 0.07) 0px 8px 26px 0px`
- `rgba(91, 92, 226, 0.22) 0px 7px 18px 0px`

## Shapes

Most elements use 5px corners. Measured radii, most used first:

- **sm (5px):** 128 elements.
- **xl (12px):** 40 elements.
- **md (7px):** 20 elements.
- **lg (10px):** 20 elements.

## Components

Measured from the rendered page. Token values reference the tokens above.

- **button-primary (“Selected Work”):** #5B5CE2 fill, #555B70 text, 12.32px/600, padding 7.2px 0px.
- **button-primary-hover:** background #5B5CE2, text #171A28 on hover.
- **button-secondary (“View my projects”):** #5B5CE2 fill, #FFFFFF text, 13.12px/650, 7px radius, padding 11.52px 16.8px, shadow `rgba(91, 92, 226, 0.22) 0px 7px 18px 0px`.
- **button-tertiary (“All projects”):** #171A28 fill, #F7F8FC text, 11.52px/600, 4px radius, padding 7.68px 12px, border 1px solid #171A28.
- **button-ghost (“Get in Touch”):** transparent fill, #171A28 text, 13.12px/650, 7px radius, padding 11.52px 16.8px, border 1px solid #CFD4E3.
- **input-field (“Search projects — try “typing te”):** #FFFFFF fill, #171A28 text, 13.92px/400, 5px radius, padding 11.2px 16px 11.2px 46.4px, border 1px solid #E4E7F0.
- **card:** #FFFFFF fill, #171A28 text, 17.6px/400, 12px radius, padding 0px, border 1px solid #858BA0.
- **link:** transparent fill, #5B5CE2 text, padding 0px.

## Do's and Don'ts

- Do use #F7F8FC for the page and lift surfaces in small steps: #F7F8FCED, #FFFFFFEB, #FFFFFF, #EFEFEF.
- Do keep text in 3 levels: #171A28, #555B70, #62687C.
- Do reserve #5B5CE2 for primary actions and key highlights.
- Do set headlines in Plus Jakarta Sans with tight tracking (-0.09em).
- Do reuse the measured spacing steps (8px, 10.4px, 25.6px).
- Do use 5px corners on most elements; larger surfaces also use 12px, 7px and 10px.
- Don't introduce new font families beyond Plus Jakarta Sans and JetBrains Mono.
- Don't use #5B5CE2 for large backgrounds or body text.
- Don't make interface transitions slower than 0.5s.

## Motion

Interface transitions are quick: 0.24s, 0.18s, 0.2s, 0.36s.

- **Easing:** `ease`, `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- **Reduced motion:** the page responds to `prefers-reduced-motion`.

Generated by [Sitepeel](https://sitepeel.dev/design-md/shisiracharya7.com.np/), the free DESIGN.md generator (engine 2026.10.29+9867fba6dd0c).
