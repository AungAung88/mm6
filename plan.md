# Plan: MM6 Walkthrough Website

## Goal

Build a browsable website that presents the Might & Magic VI quest walkthrough currently stored in `raw_text.txt` as a polished, easy-to-navigate web experience.

## Source Material

- `raw_text.txt` — an MM6 quests guide (Version 1.4), covering most quests through the end of the game.
- Structure of the source:
  - Organized into 5 parts by difficulty: Part I (beginner) through Part V (advanced)
  - Each quest has fields: title, received from, location, special problems, difficulty, description
  - Quests in boldface in the original are required (note: bold is lost in the plain text)
  - Interlude sections contain general strategy/advice between parts

## Desired Features

- **Browsable quest list** — all quests in suggested completion order
- **Filtering/search** — by part/difficulty, and search by quest name, location, or NPC
- **Quest detail view** — each quest's fields (giver, location, difficulty, special problems, description) presented clearly
- **Required vs. optional quests** — visually distinguish main-story quests from side quests
- **Interludes/strategy notes** — preserved as their own readable sections

## Design Direction

The site should feel **minimalistic and premium**, with mobile responsiveness as a first-class requirement.

- **Mobile first** — layout designed for small screens, gracefully scaling up to desktop
- **Minimalism** — generous whitespace, restrained color palette, few visual elements, no clutter; content is the focus
- **Premium vibe** — refined typography, subtle transitions/animations, high-quality spacing and alignment, tasteful use of depth (shadows/borders), dark and/or muted tones with a single accent color
- **Legible long-form reading** — quest descriptions are long text blocks, so readable line length, line height, and font choice matter
- **Clear hierarchy** — use type scale and weight (rather than heavy chrome) to distinguish parts, quests, and fields
- **Accessible** — sufficient contrast, keyboard navigable, respects prefers-reduced-motion

## Architecture Decision

**Static site with `localStorage` quest progress** (decided).

- Content is fixed and small (~60 quests), so the whole dataset ships as bundled JS and filtering/search runs client-side — no backend needed
- Free/simple hosting (GitHub Pages, Netlify, Cloudflare Pages), zero server maintenance
- Quest progress saved per-device via `localStorage`; revisit a backend only if we later need accounts or cross-device sync
- **Stack: plain HTML/CSS/JS** — no framework or build step needed at this scale; open `index.html` directly or drop on any static host

## Build Status: Done

Files:

| File | Purpose |
|---|---|
| `index.html` | Shell: header, search, filter chips, content root |
| `styles.css` | Mobile-first styles (dark, Fraunces + Inter, accent gold) |
| `app.js` | Renders quests from data; search, filters, expand/collapse, progress in `localStorage` (`mm6-walkthrough-progress-v1`) |
| `data.js` | Generated dataset — **do not edit by hand** |
| `scripts/build-data.mjs` | Parser: `raw_text.txt` → `data.js` (run `node scripts/build-data.mjs` after editing the source) |

Features delivered:

- 49 quests across 5 parts, in suggested order; 17 marked Required (inferred — see caveat below)
- Search across title/NPC/location/problems/difficulty/description
- Filters: All / Required / To do / Done
- Per-quest expand for details (From, Where, Difficulty, Watch out, description)
- Check-off progress with progress bar; persists across reloads via `localStorage`
- Interludes rendered as callout blocks (shown only in the unfiltered view)
- Sticky blurred toolbar; verified at 390 px (no horizontal overflow, stacked toolbar, wrapping titles)

Verification: parser asserts 5 parts / 49 quests; browser-tested search, all four filters, check-off, persistence across reload, zero console errors.

## Open Questions

- Any extra content beyond `raw_text.txt` (maps, images, circus/stable schedules referenced in the text)?
- Deployment target (local only, GitHub Pages, etc.)?
- Required-quest markings: the source says boldface = required, but bold is lost in the plain text — the 17 required flags are inferred from the main chain (letter delivery, Find Nicolai, 6 council quests, 4 memory crystals, Varn, Control Center, Free Archibald, The Hive)
