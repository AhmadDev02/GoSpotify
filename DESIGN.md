# GoSpotify — Design System & Direction (`DESIGN.md`)

## Identity & Design Read
- **Product:** GoSpotify — Spotify Library, Track Search & Playlist Curation Workspace
- **Audience:** Spotify listeners who want a fast, focused workspace to search tracks, inspect song details, browse playlists, and organize tracks in batches.
- **Design Read:** Reading this as: Music curation web app (login + signed-in workspace) for Spotify listeners, in a warm-charcoal editorial vinyl-console style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Three Dials
- **ENERGY: 2 (Balanced)** — Confident editorial typography paired with crisp album artwork and restrained surfaces; clear contrast without loud neon clutter.
- **RHYTHM: 2 (Consistent with intentional breaks)** — Asymmetric split layout on Login, structured left rail + focused workspace panels inside the dashboard, and varied proportions between hero headers and dense track lists.
- **MOTION: 1 (Hover, focus & state transitions only)** — Crisp 150ms–180ms hover/focus transitions and subtle active-state shifts. No looping pulses, floating cards, or stacked scroll animations. All motion respects `prefers-reduced-motion: reduce`.

## Visual Levers
1. **One focal point per screen:**
   - Login: Primary "Continue with Spotify" authorization CTA inside the right-hand auth panel.
   - Home / Search: Search bar and active track list (or Top Tracks when idle).
   - Playlists: Playlist grid with "Create playlist" action.
   - Track / Playlist Detail: Cover artwork + primary playback/add action.
2. **One deliberate accent:**
   - Dark theme (`theme-dark-studio`, default): Spotify Emerald `#1ED760` (paired with `#071A0E` ink on solid buttons, **9.41:1** contrast).
   - Light theme (`theme-light-paper`, toggleable): Deep Studio Green `#147A3A` (paired with `#FFFFFF` ink on solid buttons, **5.42:1** contrast).
   - Accent is reserved strictly for primary CTAs, active navigation markers, and focus/selection states — never spread across borders, icons, and backgrounds at once.
3. **Identity motif:**
   - **Vinyl Catalog / Liner-Note Rail:** 1px structural dividers, crisp square-ish artwork frames (`6px` radius), tabular track durations (`font-variant-numeric: tabular-nums`), and clean hierarchy between editorial display headers (`Syne`) and high-legibility UI body (`Plus Jakarta Sans`).

## Color Tokens (WCAG AA Verified)

### Dark Studio (`theme-dark-studio`, Default)
- `--bg-canvas`: `#111312` (warm obsidian charcoal)
- `--bg-surface`: `#191D1B` (elevated matte panel)
- `--bg-surface-2`: `#222725` (hover / input surface)
- `--border-subtle`: `#2E3532` (structural divider)
- `--border-control`: `#6A7670` (interactive borders, >= 3.2:1 against surfaces)
- `--text-primary`: `#F3F5F4` (**17.04:1** on `#111312`)
- `--text-secondary`: `#A8B3AE` (**7.89:1** on `#191D1B`)
- `--accent`: `#1ED760` (**9.72:1** on `#111312`)
- `--accent-hover`: `#38E374`
- `--accent-ink`: `#071A0E` (**9.41:1** on `#1ED760`)
- `--danger`: `#FF8A8A` (**7.51:1** on `#191D1B`)

### Light Paper (`theme-light-paper`, Toggleable)
- `--bg-canvas`: `#F5F4F0` (archival liner-note paper)
- `--bg-surface`: `#FFFFFF`
- `--bg-surface-2`: `#EAE8E2`
- `--border-subtle`: `#D6D3CB`
- `--border-control`: `#6E7570` (**4.73:1** on `#FFFFFF`)
- `--text-primary`: `#141715` (**16.40:1** on `#F5F4F0`)
- `--text-secondary`: `#4D5450` (**7.78:1** on `#FFFFFF`)
- `--accent`: `#147A3A` (**4.92:1** on `#F5F4F0`)
- `--accent-hover`: `#10632F`
- `--accent-ink`: `#FFFFFF` (**5.42:1** on `#147A3A`)
- `--danger`: `#B91C1C` (**6.47:1** on `#FFFFFF`)

## Typography & Radius Scale
- **Display Font:** `Syne` (600, 700) — architectural, music-poster presence for `h1` and page titles.
- **Body / UI Font:** `Plus Jakarta Sans` (400, 500, 600, 700) — balanced geometric legibility for track titles, metadata, and Indonesian/English copy.
- **Radii:**
  - `--radius-art`: `6px` (album covers & playlist covers)
  - `--radius-control`: `8px` (inputs, buttons, rows, select boxes)
  - `--radius-panel`: `14px` (auth card, modals, feature panels)
  - `--radius-pill`: `999px` (reserved strictly for the primary Spotify action button and status chips)
