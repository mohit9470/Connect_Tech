---
version: alpha
name: Connect Tech — Campus Skill Exchange
description: A clear, lively marketplace for students to find peer guidance and share skills. A cool paper-white ground, ink navy, and an electric violet action color give it focus; a small citrus accent marks useful opportunities and active moments. Profiles and discovery use generous, photo-agnostic layouts so names, skills, context, and trust signals stay readable with or without profile images.
colors:
  primary: "#5146D8"
  primary-hover: "#4035B8"
  primary-soft: "#F0EFFF"
  accent: "#D8F26A"
  ink: "#20223A"
  body: "#4D5267"
  muted: "#5B6074"
  line: "#E3E6EE"
  canvas: "#F7F8FC"
  surface: "#FFFFFF"
  success: "#19765A"
  warning: "#415216"
  danger: "#B83C55"
  on-primary: "#FFFFFF"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(2.8rem, 6vw, 5.4rem)"
    fontWeight: 700
    lineHeight: 0.99
    letterSpacing: "-0.055em"
  heading:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(1.6rem, 3vw, 2.45rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  control: "0.75rem"
  card: "1rem"
  panel: "1.5rem"
  pill: "9999px"
spacing:
  unit: "0.25rem"
  section: "5rem"
components:
  primary-button:
    background: "{colors.primary}"
    foreground: "{colors.on-primary}"
    radius: "{rounded.control}"
    min-height: "2.875rem"
  card:
    background: "{colors.surface}"
    border: "1px solid {colors.line}"
    radius: "{rounded.card}"
  search-field:
    background: "{colors.surface}"
    border: "1px solid {colors.line}"
    radius: "{rounded.control}"
---

## Overview

Connect Tech is a student-to-student skill exchange. The visual language combines the clarity of a course directory with the warmth of a peer community. The getdesign.md Airbnb marketplace analysis informed the approachable search and profile patterns; its travel identity, palette, photography, and brand assets are not carried over.

## Colors

- Violet is reserved for the main action, selected navigation, and active controls.
- Citrus is a small signal for a new opportunity or a single important highlight. Never use it for long text.
- Ink navy carries headings and primary text. Muted text uses the body and muted tokens, never low-contrast gray on colored fills.
- Cool white is the page ground; white surfaces hold forms and information groups. Use borders for separation and reserve shadows for popovers and dialogs.
- Status colors mean pending/warning, successful, and destructive states consistently across student and admin routes.

## Typography

Use Manrope for interface and display text. Keep headings sentence case and compact; body text is comfortably spaced and usually under 75 characters per line. Use Geist Mono only for code or literal technical values.

## Layout

- Use a centered content column with generous page gutters and a consistent maximum width.
- On the home page, lead with a left-aligned invitation and a working path into mentor discovery. Show one profile preview as evidence of the product, not a stack of decorative cards.
- Discovery places search and filters before results. Profiles make the student, skills, trust signals, and request action easy to scan.
- Task pages prioritize current state and next action. Admin pages favor compact tables and clear moderation controls.
- Admin lists paginate at 20 rows server-side for users and reports, with open reports supporting bulk resolve/dismiss.
- At narrow widths, preserve the same hierarchy, make controls full-width where helpful, and allow dense tables to scroll within their region.

## Elevation & Depth

Default to flat surfaces with a clear border. Use one soft, offset shadow for a menu or dialog that sits above content. Avoid shadows on every card.

## Shapes

Use 12px control corners and 16px information surfaces. Reserve pill shapes for small status labels, filter chips, and avatars. Avoid nesting rounded panels.

## Components

- Primary actions use violet with a visible keyboard focus ring. Secondary actions use a white surface and full border.
- Inputs are at least 44px high, have persistent labels, and show focus with both a color and outline change.
- Status labels use text and iconography, not color alone.
- Empty and error states explain what happened and give the next useful action.
- Profile initials are a deliberate fallback when no image exists; do not fabricate portraits or ratings.

Shared primitives live in `src/components/ui/` and are the default for new surfaces:

- `Avatar` — solid violet initials; never a decorative gradient.
- `StatusBadge` — one label/tone/icon mapping for requests, accounts, verification, and skill intent.
- `Notice` — success, error, and info banners with an optional dismiss action.
- `EmptyState` — dashed panel with one clear next action.
- `Modal` — `role="dialog"`, `aria-modal`, Escape to close, focus trap, scroll lock, focus restoration, and an optional initial-focus target.
- `ConfirmDialog` — destructive confirmation built on `Modal`, with cancel focused first and a loading state.
- `Pagination` — server-backed list navigation with visible range and disabled states while loading.
- `Spinner` and `LoadingState` — consistent loading feedback with an accessible status role.

## Implementation notes

- Tokens are defined in `src/app/globals.css` under `@theme`. `--color-blue-*` is aliased to the violet brand ramp so existing utilities stay on-system.
- The slate ramp is intentionally darker than stock Tailwind for contrast: `slate-400` is `#6F7488` and `slate-500` is `#5B6074`.
- Body copy and controls use `text-sm` or larger. Badges may use `text-xs`; avoid 10–11px text for readable content.
- Use sentence case everywhere, including page titles, labels, tabs, and buttons.
- Use Lucide icons with `aria-hidden="true"` when adjacent text already names the action.
- Prefer `border` over `shadow` for cards. Reserve elevation for menus, dialogs, and focused auth panels.
- Toggles and filter chips are `<button>` elements with `aria-pressed`; never a clickable `<span>`.
- The global skip link targets `#main-content`; every top-level page provides that id.
- Reduced motion disables the authored hero entrance and smooth scrolling, not all motion.

## Do’s and Don’ts

- Keep product claims tied to existing application data and behavior.
- Keep peer guidance, skill proficiency, assessment status, and moderation states distinct and accurate.
- Use Lucide icons consistently; never use emoji or Unicode symbols as interface icons.
- Respect reduced-motion preferences and retain visible focus, readable contrast, and touch-sized controls.
- Avoid decorative gradients, generic feature-card grids, and all-caps eyebrow labels.
- Do not reintroduce indigo, purple, or one-off accent palettes; map new work to the brand, semantic, and neutral tokens.
- Admin routes use the admin layout chrome only. Do not nest the public `Navbar` or `Footer` inside an admin page.
