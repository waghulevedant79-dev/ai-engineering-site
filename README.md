# AI Engineering — an interactive course

An interactive learning site for AI-engineering concepts: every idea is an **animated, isometric diagram** that you step through, with metrics, "key idea" / "watch out" cards, progress tracking, search and a step timeline.

This is **v1 — the "AI Engineering" course** (24 lessons, 8 sections). *Agentic AI* and *Generative AI* are shown as **Coming soon** tiles in the sidebar and unlock in the next version.

---

## 1. Tech stack

| Layer | Technology | What it does |
|---|---|---|
| Framework | **Next.js 16** (App Router) | React framework — pages, routing, dev server, production builds |
| UI library | **React 19** | Component model, client components (`"use client"`) |
| Language | **TypeScript 5** | Type safety across data + components |
| Styling | **Tailwind CSS 4** + CSS variables | Utility classes + theming (light/dark) in `globals.css` |
| Animations | **SVG + CSS keyframes** | Every lesson diagram is a hand-built animated SVG (no animation library needed) |
| Icons | **lucide-react** | All the small icons |
| State | **Zustand 5** (+ persist) | Current lesson, step, zoom, theme, progress — saved to `localStorage` |
| Fonts | `next/font` (Inter, Space Grotesk, JetBrains Mono) | Self-hosted Google fonts, no layout shift |

**No database is needed to run the site.** (The repo contains Prisma files from the starter template, but the course app never touches them.)

## 2. Run it in VS Code (after downloading the `.tar`)

1. **Extract** the `.tar.gz` file to a folder and open that folder in VS Code (`File → Open Folder…`).
2. **Install Node.js** version 20 or newer — get it from <https://nodejs.org> (the LTS installer is fine). Check it in the VS Code terminal:
   ```bash
   node -v
   ```
3. **Install dependencies** (one time, ~1–2 minutes):
   ```bash
   npm install
   ```
4. **Start the dev server**:
   ```bash
   npm run dev:plain
   ```
   (If you use macOS/Linux, `npm run dev` also works — it is identical plus a `dev.log` file.)
5. Open **http://localhost:3000** in your browser. Edit any file, save, and the page hot-reloads instantly.

### Production build (optional)

```bash
npm run build:win        # works on Windows, macOS and Linux
node .next/standalone/server.js
```

Then open http://localhost:3000 — it now runs the optimized production build.

> If you use **Bun** instead of npm: `bun install`, `bun run dev:plain` — everything works the same.

## 3. Where to change things (quick map)

| I want to… | Edit this |
|---|---|
| Change a lesson's title / description / steps text | `src/data/steps/*.ts` (one file per section) |
| Add or reorder lessons & sections | `src/data/steps/*.ts` + `src/data/course.ts` |
| Change sidebar labels, button text, toasts | `src/lib/ui.ts` |
| Set the Instagram link | `INSTAGRAM_URL` at the top of `src/components/course/TopNav.tsx` |
| Change colors / light-dark theme | CSS variables at the top of `src/app/globals.css` |
| Change zoom limits (50 %–300 %) | `ZOOM_STEPS` in `src/lib/store.ts` |
| Change keyboard shortcuts | `src/app/page.tsx` (`onKey` handler) |
| Tweak the animated diagrams | `src/components/scenes/*.tsx` + shared shapes in `src/components/iso/kit.tsx` |
| Change page title / favicon / metadata | `src/app/layout.tsx` |

## 4. What's inside

```
src/
├─ app/
│  ├─ page.tsx            # the whole app screen + keyboard shortcuts
│  ├─ layout.tsx          # fonts, metadata, favicon
│  └─ globals.css         # design system: colors, shadows, animations
├─ components/
│  ├─ course/             # TopNav, CourseTree, LessonStage, StepPanel, SearchModal, Toast
│  ├─ iso/kit.tsx         # isometric drawing kit (boxes, laptops, flows, pills…)
│  └─ scenes/             # one animated SVG scene per lesson
├─ data/
│  ├─ course.ts           # section list + lesson lookup helpers
│  ├─ types.ts            # TypeScript shapes (Lesson, Step, Metric…)
│  └─ steps/              # all course content, one file per section
└─ lib/
   ├─ store.ts            # Zustand state (lesson, step, zoom, theme, progress)
   └─ ui.ts               # all static UI strings (English)
```

## 5. Keyboard shortcuts

| Key | Action |
|---|---|
| `→` / `Enter` | next step |
| `←` | previous step |
| `Space` | pause / resume animation |
| `R` | replay animation |
| `+` / `−` | zoom the animation in / out |
| `0` | reset zoom to 100 % |
| `Ctrl K` | open search |
| `Esc` | close search |

## 6. Feature notes

- **Zoom** controls (`−` `100%` `+` `Fit`) float at the bottom-right of the animation stage. Zooming only affects the animation container, not the page. When zoomed in, drag to pan and use `Ctrl`/`⌘ + mouse wheel` to zoom, too.
- **Progress** (completed lessons, checkboxes in "You'll learn", last step per lesson) is stored in your browser's `localStorage` — no account, no server.
- **Coming soon** tiles (Agentic AI, Generative AI) are locked placeholders that show a toast when clicked; build their content in a future version by adding new section files.
- The bottom step timeline is fully connected — the colored progress line runs through every step number from 1 to N.
