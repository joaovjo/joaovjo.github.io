---
version: "alpha"
name: "João Vitor de Jesus Oliveira Portfolio"
description: "Visual identity and design tokens for the live website joaovjo.com.br, powered by Tailwind CSS v4 and Alpine.js."

colors:
  # Light Mode (Root)
  background: "oklch(100% 0 0)"
  foreground: "oklch(14.5% 0 0)"
  card: "oklch(100% 0 0)"
  card-foreground: "oklch(14.5% 0 0)"
  popover: "oklch(100% 0 0)"
  popover-foreground: "oklch(14.5% 0 0)"
  primary: "oklch(20.5% 0 0)"
  primary-foreground: "oklch(98.5% 0 0)"
  secondary: "oklch(97% 0 0)"
  secondary-foreground: "oklch(20.5% 0 0)"
  muted: "oklch(97% 0 0)"
  muted-foreground: "oklch(55.6% 0 0)"
  accent: "oklch(97% 0 0)"
  accent-foreground: "oklch(20.5% 0 0)"
  destructive: "oklch(57.7% .245 27.325)"
  border: "oklch(92.2% 0 0)"
  input: "oklch(92.2% 0 0)"
  ring: "oklch(70.8% 0 0)"

  # Dark Mode (Overrides under .dark selector)
  dark-background: "oklch(14.5% 0 0)"
  dark-foreground: "oklch(98.5% 0 0)"
  dark-card: "oklch(20.5% 0 0)"
  dark-card-foreground: "oklch(98.5% 0 0)"
  dark-popover: "oklch(26.9% 0 0)"
  dark-popover-foreground: "oklch(98.5% 0 0)"
  dark-primary: "oklch(92.2% 0 0)"
  dark-primary-foreground: "oklch(20.5% 0 0)"
  dark-secondary: "oklch(26.9% 0 0)"
  dark-secondary-foreground: "oklch(98.5% 0 0)"
  dark-muted: "oklch(26.9% 0 0)"
  dark-muted-foreground: "oklch(70.8% 0 0)"
  dark-accent: "oklch(37.1% 0 0)"
  dark-accent-foreground: "oklch(98.5% 0 0)"
  dark-destructive: "oklch(70.4% .191 22.216)"
  dark-border: "oklch(100% 0 0 / 10%)"
  dark-input: "oklch(100% 0 0 / 15%)"
  dark-ring: "oklch(55.6% 0 0)"

typography:
  font-sans: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'
  font-mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'

  h1:
    fontFamily: "{typography.font-sans}"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  h2:
    fontFamily: "{typography.font-sans}"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: "-0.025em"
  h3:
    fontFamily: "{typography.font-sans}"
    fontSize: "1.0rem"
    fontWeight: 600
    lineHeight: 1.5
  h4:
    fontFamily: "{typography.font-sans}"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "{typography.font-sans}"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  badge:
    fontFamily: "{typography.font-sans}"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3

rounded:
  sm: "0.125rem"
  md: "0.375rem"
  lg: "0.5rem"
  xl: "0.625rem"
  full: "9999px"

spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.25rem"
  "2xl": "1.5rem"
  "3xl": "2.5rem"
  "4xl": "3rem"

components:
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.lg}"
  button:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "2.25rem"
  badge-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.md}"
---

# Design Rationale

## Overview

Structured Professionalism meets Responsive Minimalist Design. The visual identity of the live `joaovjo.com.br` website is optimized as a high-readability resume portfolio. Built with Tailwind CSS v4 and Alpine.js, it avoids unnecessary layout noise, focusing on crisp hierarchies, borders, and structured card components. 

The site features a smooth light/dark mode transition controlled via Alpine.js store variables. Crucially, the entire layout is print-optimized, overriding dark mode styling to a clean, paper-friendly black-and-white theme when printing is detected.

---

## Colors

The theme uses OKLCH color notations to provide precise gray scales and tints under modern color profiles:

- **Light Mode (`:root`):**
  - **Background & Card (`oklch(100% 0 0)`):** Clean, pure white foundation.
  - **Foreground (`oklch(14.5% 0 0)`):** Deep neutral gray for soft, high-contrast text.
  - **Primary (`oklch(20.5% 0 0)`):** Charcoal black used for badges and primary accents.
  - **Secondary / Accent / Muted (`oklch(97% 0 0)`):** Soft gray fill for secondary elements and hover states.
  - **Border (`oklch(92.2% 0 0)`):** Subtle slate boundary.

- **Dark Mode (`.dark`):**
  - **Background (`oklch(14.5% 0 0)`):** Warm charcoal black.
  - **Foreground (`oklch(98.5% 0 0)`):** Clean off-white.
  - **Card (`oklch(20.5% 0 0)`):** Raised charcoal gray surfaces.
  - **Border (`oklch(100% 0 0 / 10%)`):** Faint semi-transparent white outline.

- **Print Media Override:**
  - When printed (`@media print`), both `:root` and `.dark` variables are forced to a plain paper theme (White background, black text, slate borders) to ensure legibility and printer ink conservation.

---

## Typography

The site utilizes system-ui defaults for maximum loading speed and platform-native integration:

- **Font Stack:** Defaults to system fonts (`ui-sans-serif, system-ui, sans-serif`) for UI content, and system monospaced fonts (`ui-monospace, SFMono-Regular`) for tags and code snippets.
- **Hierarchy:**
  - Profile headers use a semi-bold `20px` (`h1`) structure.
  - Section dividers use `18px` (`h2`) text with a tight letter spacing (`-.025em`) to define readable content boundaries.
  - Sub-items and card titles use `16px` (`h3`) or `14px` (`h4`) weights.
  - Body summary and descriptions use a readable `14px` (`text-sm`) font with a relaxed line-height of `1.625`.

---

## Layout

Layout structure is designed as a single-column, centered flow with standard spacing parameters:

- **Container Width:** Bound to a maximum width of `1280px` (`max-w-7xl`) with horizontal padding (`px-6`) and vertical margins (`py-12`).
- **Separation Spacing:** Distinct sections are spaced out vertically by `40px` (`mb-10`) or `48px` (`mb-12`).
- **Timeline Structure:** The professional experience section uses a vertical timeline. A thin `1px` border line (`w-px bg-border`) is aligned on the left, with absolute-positioned bullet points (`w-[23px] h-[23px]`) marking timeline milestones.

---

## Elevation & Depth

No heavy shadow layers are used. Elevation is generated through:

- **Borders:** Thin lines (`border border-border`) delineate cards and inputs.
- **Shadows:** Standard light elements use `shadow-sm` which transitions smoothly to a raised state `shadow-md` with highlighted border lines (`border-ring/50`) when hovering over professional experience cards.
- **Opacity Tints:** Minor components like soft skills are styled using `bg-primary/10` to stand out without needing heavy structural styling.

---

## Shapes

Shapes follow a strict rounded-corner scale:

- **Buttons & Inputs:** Uses `rounded-md` (`0.375rem` / 6px) to match standard web controls.
- **Tags & Badges:** Use either `rounded-md` (hard skills) or fully rounded pill shapes `rounded-full` (soft skills) to separate skill categories visually.
- **Cards:** Custom containers utilize `rounded-lg` (`0.5rem` / 8px) or `rounded-xl` (`0.625rem` / 10px) to form outer enclosures.

---

## Components

The design system maps properties for primary UI blocks:

### Cards
- Layout blocks for experiences and skills use flat cards with `p-4` or `p-5` padding and explicit border outlines.

### Buttons
- Controls like theme toggle and language selector utilize an outline theme (`border-border bg-background`) with hover transitions (`transition-colors duration-200`) that invert contrast on cursor hover (`hover:bg-accent hover:text-accent-foreground`).

### Badges / Tags
- **Hard Skills:** Styled using `{colors.secondary}` background and `{colors.secondary-foreground}` text.
- **Soft Skills:** Styled using a 10% primary tint background and raw `{colors.primary}` text.

---

## Do's and Don'ts

### Do's
- **DO** test any styling changes against `@media print` rules to prevent dark background rendering during printing.
- **DO** use the default OKLCH color mappings to keep light and dark mode colors consistent.
- **DO** use `rounded-md` for standard buttons, and `rounded-full` only for soft skill badges.
- **DO** keep layouts inside the `max-w-7xl` container.

### Don'ts
- **DON'T** add saturated colors or custom background elements that deviate from the neutral gray/charcoal scale.
- **DON'T** introduce heavy drop-shadows; rely on thin borders and hover states for visual feedback.
- **DON'T** use external custom web fonts; stick to the system font stack to ensure immediate page loading.
