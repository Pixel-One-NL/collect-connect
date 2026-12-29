---
name: Collect2Connect
description: Calm, exact storefront for loose LEGO® parts, where the products bring the colour.
colors:
  primary: "#0b6fb8"
  primary-hover: "#074f85"
  brand: "#00a2fe"
  accent: "#29c5f6"
  tint: "#e6f7fe"
  tint-line: "#cfe9f7"
  yellow: "#ffc72c"
  yellow-soft: "#fff4d1"
  surface: "#ffffff"
  surface-soft: "#f7f9fc"
  ink: "#0f1b2d"
  ink-raised: "#1a2a40"
  text: "#33445a"
  muted: "#5b6b80"
  line: "#e3e8ef"
  line-soft: "#edf1f6"
  line-strong: "#8392a6"
  on-dark-muted: "#c9d4e2"
  on-primary-muted: "#e3f3fc"
  success: "#137a3a"
  success-soft: "#e8f5ec"
  warning: "#9a5b00"
  warning-soft: "#fff4e0"
  danger: "#b42318"
  danger-soft: "#fdecea"
typography:
  display:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "60px"
    fontWeight: 700
    lineHeight: "60px"
    letterSpacing: "-0.025em"
  h1:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: "40px"
    letterSpacing: "-0.015em"
  h2:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: "32px"
    letterSpacing: "-0.0125em"
  h3:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "24px"
    letterSpacing: "-0.01em"
  h4:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: "24px"
  body-lg:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  caption:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
rounded:
  sm: "4px"
  md: "6px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "14": "56px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-dark-hover:
    backgroundColor: "{colors.ink-raised}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  button-outline-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  chip-active:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
  tag:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "0 8px"
    height: "24px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "16px"
  nav-item:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    padding: "0 16px"
    height: "44px"
  nav-item-hover:
    backgroundColor: "{colors.primary-hover}"
  nav-item-current:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.ink}"
---

# Design System: Collect2Connect

## Overview

**Creative North Star: "The Sorted Parts Drawer"**

The storefront works like a well-kept parts drawer: every piece has its place, a label and a count. White compartments that share their dividing lines, and compact type, keep thousands of near-identical parts easy to compare. Numbers, colour names, prices and stock always sit in the same spot.

The interface stays calm so the bricks can be colourful. Blue marks what you can do, pale blue opens a page, and yellow appears rarely. Product photos and the brick-built mascots carry the play; the controls around them do not.

It must never look like an official LEGO shop, a cluttered marketplace, a toy-shop cartoon or a generic tech startup.

**Key Characteristics:**

- Product grids built as one drawer: cells with shared lines inside one rounded frame
- A solid blue navigation bar, with pale-blue page openings and footer
- One action blue, with yellow as a rare highlight
- One typeface in a compact scale, with tabular figures for data
- Plain words and underlined links before icons, badges and boxes
- Few mascots, shown large

## Colors

A cool, quiet palette of blue and blue-grey, with one warm yellow.

### Primary

- **Action Blue** (`primary`, #0b6fb8): primary buttons, links, active states, focus rings and the navigation bar. White text on it measures 5.28:1.
- **Deep Action Blue** (`primary-hover`, #074f85): hover state of Action Blue.
- **Coco Blue** (`brand`, #00a2fe): logo and decorative brand shapes only. White text on it measures 2.76:1, so it never carries text.
- **Drawer Blue** (`tint`, #e6f7fe): page-opening bands, footer and its studs, active chips and the current navigation item, with `tint-line` (#cfe9f7) for borders on it.

### Secondary

- **Brick Yellow** (`yellow`, #ffc72c): the set-completion band and highlight tags, always with ink text (11.08:1). `yellow-soft` (#fff4d1) backs search matches.

### Tertiary

- **Sky Accent** (`accent`, #29c5f6): small decorative details on dark surfaces.

### Neutral

- **Ink** (`ink`, #0f1b2d): headings, prices, control labels and toast messages. `ink-raised` (#1a2a40) is its hover shade.
- **Slate Text** (`text`, #33445a): body copy.
- **Muted Slate** (`muted`, #5b6b80): captions, part numbers, counts and placeholders; 5.44:1 on white.
- **Hairlines** (`line` #e3e8ef, `line-soft` #edf1f6, `line-strong` #8392a6): compartment lines, inner dividers, and the edges of fields and secondary buttons (3.17:1 on white).
- **Surfaces** (`surface` #ffffff, `surface-soft` #f7f9fc): page and cards; quiet panels and hover fills.
- **On-colour text** (`on-dark-muted` #c9d4e2, `on-primary-muted` #e3f3fc): secondary text on ink and on Action Blue.

### Feedback

- **Success** (#137a3a), **Warning** (#9a5b00) and **Danger** (#b42318), each with a soft background. They show stock, order status and validation, always with text.

### Named Rules

**The Colourful Bricks Rule.** Product photos, colour swatches and mascots are the most colourful things on the page. If the interface competes with them, tone down the interface.

**The Rare Yellow Rule.** Yellow highlights; it never marks an ordinary action. Do not pair it with red.

**The Named Colour Rule.** A LEGO colour swatch always comes with its colour name, visible or available to assistive technology.

## Typography

**Display, Body and Label Font:** Instrument Sans, self-hosted as a variable font (400 to 700), with system sans-serif fallbacks.

One clear, slightly compact sans-serif does all the work. Hierarchy comes from weight, size and ink colour, not from a second typeface.

### Hierarchy

| Role | Phone | From 640px | Weight | Use |
|---|---|---|---|---|
| Display | 32px/36px | 40px/44px, 60px/60px from 1024px | 700 | The home headline, nothing else |
| H1 | 24px/32px | 32px/40px | 700 | The title of every page, and the set band |
| H2 | 20px/28px | 24px/32px | 700 | A section of a page |
| H3 | 18px/24px | same | 700 | Title of a card, dialog or drawer; product-card price |
| H4 | 16px/24px | same | 700 | Heading inside a card, footer columns, totals |
| Body large | 16px/24px | same | 400 or 600 | Introductions, navigation, large controls |
| Body | 14px/20px | same | 400 or 600 | Interface and product text |
| Caption | 12px/16px | same | 400 or 600 | Part numbers, counts, hints, stock |

### Named Rules

**The Three Weights Rule.** 700 belongs to headings and comes with the heading size. Everything else is 400, or 600 for names, labels, buttons and emphasis. The theme has no other sizes or weights, so never set a weight on a heading or a size per breakpoint.

**The Heading Stands Alone Rule.** No small label above a heading. If a heading needs explaining, rewrite it or add one sentence below.

**The Straight Column Rule.** Prices, stock and quantities use tabular figures and Dutch number formatting, so values line up and can be compared.

## Layout

- **Container:** at most 1320px wide, with 16px gutters, or 24px from 640px.
- **Breakpoints:** 640, 768, 1024 and 1280px. Layouts start at phone size and expand.
- **Rhythm:** 4px base. Use 8 to 16px within components, 16 to 24px between related groups, and 56px above and below home-page sections.
- **Headings:** page title 16px below the breadcrumbs, 8px to its lead, 40px from the header band to the content. Section and card headings: 4px to a lead, 16px to the content. 56px above a section on inner pages, 40px above a heading in running text. Open pages with `PageHeader` and sections with `SectionHeading`.
- **Product grid:** two columns on phones, three from 640px and four from 1280px. Use the `compartments` utility: no gaps, shared 1px lines.
- **Catalogue:** a 256px filter column beside the results from 1024px. Below that, filters open in a drawer.
- **Header:** sticky. Search sits between logo and account on larger screens and gets its own row on phones.
- **Density:** compact in catalogue, cart and tables; roomier on home and content pages.

## Elevation & Depth

The page is flat. Lines and tonal bands separate content; only things that float above the page cast a shadow.

### Shadow Vocabulary

- **Float** (`box-shadow: 0 8px 24px rgb(15 27 45 / 0.18)`): menus, search results, popovers, dialogs, drawers and toasts.

### Named Rules

**The Blue Line Rule.** A cell or card that leads somewhere gets an Action Blue border on hover. Nothing lifts or grows.

## Shapes

- **6px (`rounded-md`):** everything with a visible edge: buttons, fields, chips, cards, panels, dialogs, menus and the frame around a grid.
- **4px (`rounded-sm`):** only small parts inside another element, such as tags and checkboxes.
- **Full:** real circles only: colour dots, step numbers, switches and avatars.
- **0:** full-width bands, and cells inside a grid frame.

Borders are 1px. A row of pale-blue brick studs marks the top of the footer; it is the one literal brick shape in the interface.

## Components

### Buttons

Compact and direct. Labels are semibold on a 6px-radius shape, in heights of 32, 36 and 44px.

- **Primary:** Action Blue with white text; one per group.
- **Outline:** white with an Action Blue border and text, filling blue on hover. For repeated actions in list rows.
- **Secondary:** white with a strong border that turns ink on hover.
- **Quiet and ghost:** no fill until hover. **Dark:** ink, on the yellow band. **Danger:** red, for destructive actions. **Success:** green, briefly after adding to the cart.
- **States:** 2px Action Blue outline with 2px offset on keyboard focus, 50% opacity when disabled, and a spinner while loading.

### Links

Secondary actions are underlined text, without arrows.

### Chips and tags

Chips are interactive 32px labels with a strong border; the active one uses Drawer Blue with an Action Blue border and text. Tags are static 24px labels in a soft feedback colour.

### Cards

White with a hairline border and 6px radius, for forms and summaries only. Lists of products, sets or colours are compartments, not cards.

### Inputs

White fields with a 6px radius, a strong border and 12px side padding, in heights of 32, 36 and 44px. Labels sit above and help text below.

- **Hover:** ink border. **Focus:** Action Blue border with a soft 2px ring.
- **Error:** red border, with a message replacing the help text. **Disabled:** soft grey fill and muted text.

### Navigation

A thin Deep Action Blue bar with delivery, returns and a contact link opens the page and scrolls away. Below it, a white header with logo, search, account and cart sits above a solid Action Blue bar. Items are 44px high, 16px semibold and white. The current page is a drawer label: it takes the Drawer Blue of the page opening below. The category panel hangs directly from the bar in columns. The shop's main promise sits at the end of the bar with a checkmark; on phones it moves to the top bar. Phones use a full-height list with large type.

### Search

The main tool of the shop, with a strong border and an attached blue button. Results hang from the field: underlined filter tabs, bold group names, photo, name, number and price. Matches are marked in soft yellow. The `/` shortcut works but is not advertised.

### Product cell

The labelled compartment. The order never changes: photo, part number and colour count, name, colour dot and name, price with stock, an 80px quantity field and a blue button with only a cart icon, both 36px high. The photo is 128px high, or 176px from 640px.

### Stock label

Plain coloured text: green when in stock, amber below 10 and red when sold out.

### Colour bricks

A colour is shown as a photo of a real part in that colour, with its name. Fall back to a flat swatch only when there is no photo. The home page puts the name below the brick; the colour overview puts it to the right.

### Cart drawer

Laid out like a packing slip: photo, name and line total, colour and number, price each, then quantity and an underlined "Verwijder". It ends with the subtotal and one primary button.

### Toasts

One at a time, in white text on ink; errors use Danger. No icon. "Toegevoegd aan je mandje" hangs under the cart button with an arrow, like a tooltip; on phones it appears at the bottom.

### Mascots

Few and large: the home hero, the yellow set band, sign-in, empty states and errors. They may break out of their band. The promo tiles carry one each. Most are hidden on small screens.

### Sliding headline

The question in the home headline rolls up every 3.6 seconds while the next one follows from below. It pauses on hover and while searching, stops when a visitor picks a question, and stands still with reduced motion.

### Overlays and motion

Menus and panels fade; dialogs fade and scale from 0.98; drawers slide. Backdrops are ink at 50%. All use `cubic-bezier(0.45, 0, 0.55, 1)` at 120, 200 or 280ms, and motion is practically removed when the visitor prefers reduced motion.

## Do's and Don'ts

### Do:

- **Do** use Action Blue (#0b6fb8) for primary actions and links, and keep one primary action per group.
- **Do** build every product, set and colour grid with the `compartments` utility.
- **Do** write it as a sentence or a link before reaching for an icon, badge or box.
- **Do** keep the product-card order fixed, so parts can be compared at a glance.
- **Do** show part number, colour name, price and stock wherever a part can be ordered.
- **Do** reuse the shared components in `resources/js/components/UI` and the tokens in `resources/css/app.css`.
- **Do** keep the 2px focus outline and the reduced-motion behaviour on every new component.
- **Do** place mascots beside the content, and hide them when space is tight.

### Don't:

- **Don't** resemble an official LEGO shop: no red-and-yellow brand look.
- **Don't** build a cluttered marketplace: no dense, dated tables or competing links.
- **Don't** drift into toy-shop cartoon: no rainbow interface colours, bouncy effects or childish lettering.
- **Don't** look like a generic tech startup: no decorative gradients, glass effects or abstract illustrations.
- **Don't** use labels above headings, statistic blocks, pill-shaped filters or visible keyboard hints.
- **Don't** put text on Coco Blue (#00a2fe), or use it for buttons.
- **Don't** show status or a LEGO colour through colour alone.
- **Don't** add another typeface, easing curve or shadow style.
- **Don't** copy styling that uses Tailwind's grey palette, the `border-brick-*` classes or `--color-secondary`; these are leftovers from the previous design.
