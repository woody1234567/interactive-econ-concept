---
name: interactive-econ-chapter-builder
description: >-
  Converts a chapter PDF from "Mankiw by chapters/" into an interactive,
  responsive (mobile-first) Nuxt 3 + Nuxt UI teaching module (with Traditional
  Chinese UI + English economics terms, SVG simulations, flashcards, quizzes,
  unit tests, and localStorage progress). Pauses after textbook analysis for
  user approval of the interactive design before writing code. Use when the user
  asks to convert, build, or add a new Mankiw textbook chapter to this
  interactive economics site.
---

# Interactive Econ Chapter Builder

## Overview

End-to-end workflow for transforming any chapter PDF in `Mankiw by chapters/` into a complete, tested, responsive (mobile-first), static-prerendered interactive **Nuxt 3 + Nuxt UI v3 + Tailwind CSS v4** learning module in this repository.

> [!IMPORTANT]
> **Self-Contained Beginner-First Principle (Zero-Textbook-Prerequisite & No Textbook References in UI)**:
> Always design every chapter for a **complete beginner who has NEVER heard of or read Mankiw's textbook**. The site is a standalone interactive economics course, NOT a companion workbook. Every section and interactive lab must introduce its own background story, characters, real-world dilemma, and core definitions directly on the page before asking the learner to manipulate sliders, charts, or quizzes. **Do NOT expose textbook section codes, figure/table numbers, page numbers, or Mankiw citations in the rendered UI**—present everything naturally as self-contained economics topics.

See [Chapter Architecture & Conventions](./references/chapter-architecture.md) for exact file paths, narrative callout patterns, Nuxt UI component mapping, semantic color tokens, `<ChapterPageShell>` usage, `useLearningProgress` integration, and canonical reference patterns.

## Dependencies

- No external skills or APIs required.
- Uses built-in file reading/editing tools (`read_file`, `write_file`, `edit_file`) and `run_command` with **`pnpm`** (never `npm` or `npx`).
- If you need to check exact Nuxt UI v3 component props/slots, consult the installed `@nuxt/ui` v3 API (or the `nuxt-ui` MCP server if available; note this repo uses `@nuxt/ui@^3` on Nuxt 3).

## Quick Start

When the user asks, for example: *"幫我把 Chapter 5 轉成互動式教學"* or *"Convert Chapter 5 into an interactive chapter"*:

1. Read `Mankiw by chapters/chapter <N>.pdf`.
2. Present the structured interactive design proposal and **wait for user confirmation**.
3. Implement math/logic + Vitest tests, Nuxt UI + SVG interactive components, chapter page using `<ChapterPageShell>`, and route registration.
4. Verify with `pnpm test`, `pnpm typecheck`, and `pnpm generate`.

## Workflow

### 1. Inspect Textbook PDF

- Locate `Mankiw by chapters/chapter <N>.pdf` (if not found, list `Mankiw by chapters/` to confirm the exact filename and report if missing).
- Read the PDF thoroughly and extract:
  - Chapter number, Part, English title, and Traditional Chinese title.
  - Opening narrative / real-world hook.
  - All major sections (`N-1`, `N-2`, ...) and key Figures / Tables.
  - Quantitative formulas, numerical examples, and edge cases.
  - In-chapter **Quick Quizzes**, **FYI**, **Case Study**, and **In the News** boxes.
  - End-of-chapter **Key Concepts**, **Quick Check Multiple Choice**, and **Problems and Applications**.

### 2. Propose Interactive Design & PAUSE (Mandatory Gate)

> [!IMPORTANT]
> **NEVER write code or modify project files before the user confirms the interactive design proposal.**

Present a concise, structured proposal in Traditional Chinese covering:
- Proposed sections, including the **self-contained background story / real-world hook（背景故事／情境導引）** that will open each section so a reader who has never opened the textbook can immediately grasp the motivation and characters.
- How each textbook Figure/Table/concept becomes an interactive widget (sliders, SVG graphs, shiftable curves, calculators, sandboxes, Nuxt UI tabs/accordions/alerts).
- For **concept-heavy chapters** with few mathematical formulas (e.g., Chapter 1), proactively propose alternative interactive formats such as scenario decision cards, trade-off comparators, or click classification games.
- For **section & interactive component count**, decompose **flexibly based on the chapter's actual conceptual density**—do NOT default to 6 sections/components or imitate the count of earlier chapters. Each distinct economic mechanism, graph, or major case study should get its own focused, digestible section when combining them would overcrowd a single component (short chapters might naturally have 4–5 sections; dense or multi-part chapters might have 8–12+). Only group closely related mini-concepts when they genuinely belong in one learning flow.
- List the planned utility module (`utils/ch<NN>*.ts`), unit test file (`tests/ch<NN>*.test.ts`), and components (`components/chapters/ch<NN>/*.vue`), along with the rationale for how many sections were chosen.

Wait for explicit user approval or adjustments before proceeding to Step 3.

### 3. Core Model Logic & Unit Tests

- Extract deterministic economic calculations (curves, equilibria, elasticities, opportunity costs, surplus, comparative statics) into pure TypeScript functions under `utils/ch<NN>Economy.ts` (zero-padded 2-digit chapter number, e.g., `ch05Economy.ts`).
- Write Vitest unit tests in `tests/ch<NN>Economy.test.ts` verifying every key textbook numerical example and boundary condition.
- Run `pnpm test` and confirm all tests pass before building UI components.

### 4. Build Interactive Components & Chapter Page

Follow [references/chapter-architecture.md](./references/chapter-architecture.md) strictly:
- **Self-Contained Storytelling (Beginner-First, No Textbook References in UI)**:
  - Open each major section or lab with a concise **背景故事／情境故事** narrative box (3–5 sentences) that sets the scene, introduces any recurring characters or real-world context (e.g., why a policy was passed, who the buyers/sellers are), and poses the core question *before* showing controls or graphs.
  - Explain or briefly recap prerequisite concepts inline in plain language when first used; never assume the learner read earlier chapters or any printed textbook.
  - **No textbook mappings in user-facing UI**: Never display textbook page numbers (`pp. 90–93`, `Mankiw pp. ...`), figure/table numbers (`Figure 1`, `Table 2`), textbook sub-section codes (`5-1a`), or companion-workbook copy (e.g., 「課本設定：…」「課本原情境」「課本開場事件」「對應課本圖 X」) anywhere on the page, including headers, eyebrow tags, buttons, charts, and flashcards. Use clean, beginner-friendly topic labels instead (e.g., `核心概念 · 需求彈性` or `互動實驗 · 價格與總收益`).
- **Language**: Traditional Chinese (繁體中文) UI and explanations, pairing key economic terms with original English in parentheses, e.g., `需求價格彈性（Price Elasticity of Demand）`.
- **Nuxt UI + Tailwind CSS v4 + SVG Diagrams**:
  - Prefer Nuxt UI components (`UButton`, `UBadge`, `USlider`, `UTabs`, `UAccordion`, `UAlert`, `UTooltip`, `UProgress`, `UIcon`) for controls, callouts, navigation, and assessment widgets.
  - Use `i-lucide-*` icon names via `<UIcon>` or Nuxt UI component `icon` props (resolved locally via `@iconify-json/lucide`).
  - Keep custom interactive SVG diagrams (`viewBox`, crisp labels, dynamic markers, reset-to-defaults `UButton`) for economic graphs and simulations.
- **Responsive Design (響應式設計 · Mobile-First)**:
  - Every generated page, interactive lab, SVG chart, table, flashcard grid, and quiz must be **mobile-first responsive** across phones (`375px`), tablets (`768px`), and desktops (`1280px+`) with **zero unintended horizontal page overflow**.
  - Use mobile-friendly outer section padding (`p-4 sm:p-6` or `p-4 sm:p-6 lg:p-8` — never bare `p-6 sm:p-8`) and stack section headers with action buttons via `flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3`.
  - Stack multi-column lab layouts vertically on small screens (`grid-cols-1 lg:grid-cols-2` or `grid-cols-1 lg:grid-cols-12`) and never use unprefixed `grid-cols-3` or higher (use `grid-cols-1 sm:grid-cols-3` or `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`). Reserve unprefixed `grid-cols-2` strictly for compact numeric KPI pairs.
  - Add `min-w-0` on flex/grid children that hold charts, tables, or long text; wrap every data table in `<div class="w-full overflow-x-auto">`; and use `flex flex-wrap gap-2` for preset/scenario button groups so touch targets never clip on mobile.
  - Keep `<UTabs>` labels concise (global `app.config.ts` makes tab lists horizontally scrollable on narrow screens so labels never truncate into unreadable fragments).
  - Ensure SVG `viewBox` aspect ratios and label font sizes remain legible on `375px` viewports (`w-full h-auto max-w-full select-none`, SVG text `>= 10px` and preferably `11px`–`12px`, never `text-[8px]`/`text-[9px]`), avoid hardcoded pixel widths on containers, and constrain mini-SVGs when stacked (`max-w-[240px] mx-auto md:max-w-none`).
- **Dark Mode Support (深色模式相容)**:
  - Pair all light-mode surface, border, and text utilities with `dark:` variants using warm `stone` neutrals (`bg-white dark:bg-stone-900`, `bg-stone-50 dark:bg-stone-800/60`, `border-stone-200 dark:border-stone-800`, `text-slate-900 dark:text-stone-100`, `text-slate-600 dark:text-stone-400`) and low-opacity dark callout fills (`bg-indigo-50/50 dark:bg-indigo-950/35`, `border-indigo-200 dark:border-indigo-800/70`, `text-indigo-800 dark:text-indigo-300`).
  - Preserve `hover:`/`focus:` prefixes on dark variants (e.g., `hover:bg-stone-100 dark:hover:bg-stone-800`).
  - In `<svg>` diagrams, use the global CSS variables defined in `assets/css/main.css` (`var(--econ-svg-axis)`, `var(--econ-svg-grid)`, `var(--econ-svg-grid-slate)`, `var(--econ-svg-muted)`, `var(--econ-svg-point-stroke)`, `var(--econ-svg-area-indigo)`, etc.) instead of hardcoded light-only hex colors, and pair `fill-slate-*` classes with `dark:fill-stone-*`.
- **Components**: Place section components under `components/chapters/ch<NN>/`, each emitting `@complete` when the learner interacts with it.
- **Assessment Module**: Always include:
  1. **Key Concepts Flashcards** (click-to-flip cards with clear beginner-friendly definitions and everyday examples — do not show textbook page numbers).
  2. **Quick Check Multiple Choice** (self-contained review questions with instant feedback, plain-language explanations, and `saveQuizAnswer` persistence — never reference "the textbook" or "Figure X").
  3. **Problems and Applications** (selected representative real-world problems with all necessary data stated inline and step-by-step expandable solutions, e.g. using `<UAccordion>`).
- **Chapter Page**: Create `pages/chapters/<N>.vue` wrapped in the shared `<ChapterPageShell>` component (which automatically provides the banner, `UProgress` bar, desktop sticky sidebar, sticky mobile/tablet chapter bar + `USlideover` drawer, reset `UToast`, and `useLearningProgress('ch<NN>')`).

### 5. Register Chapter & Prerender Route

- Update `data/chapters.ts`: set Chapter `<N>` to `status: 'available'` (adding the entry if not yet listed) with `estimatedMinutes` and `interactiveCount` matching the **actual** number of interactive section components built for that chapter (do not copy `6` by default).
- Update `nuxt.config.ts`: add `'/chapters/<N>'` to `nitro.prerender.routes`.

### 6. Automated Verification (Strict Gate)

Run all three verification commands using `pnpm`:

```powershell
pnpm test
pnpm typecheck
pnpm generate
```

- All existing and new Vitest tests must pass.
- `pnpm typecheck` must exit with code 0.
- `pnpm generate` must prerender `/` and `/chapters/<N>` cleanly.
  - **Windows Sandbox Note**: If `pnpm generate` fails with a transient `EPERM: operation not permitted, mkdir ...`, retry the exact command up to twice before treating it as a real error.
- **Mobile Responsive Self-Check**: Verify all new components under `components/chapters/ch<NN>/` have no unprefixed `grid-cols-3+`, no fixed pixel widths (`w-[...px]`/`min-w-[...px]`), no unwrapped `<table>` elements, no `< 10px` SVG text (`text-[8px]`/`text-[9px]`), and use `p-4 sm:p-6` section padding.
- Only declare the chapter complete after all checks succeed.

## Common Mistakes

1. **Skipping the Step 2 confirmation gate**: Always pause after analyzing the PDF so the user can steer which interactive labs are built.
2. **Using `npm` or `npx` instead of `pnpm`**: Always use `pnpm` for all commands in this repository.
3. **Duplicating chapter page chrome instead of using `<ChapterPageShell>`**: Always wrap `pages/chapters/<N>.vue` in `<ChapterPageShell>` so desktop/mobile navigation, progress bars, and toast notifications stay uniform across all chapters.
4. **Forgetting `nuxt.config.ts` prerender routes or `data/chapters.ts`**: Leaving either out means the home page still shows the chapter as locked or static SSG misses the new route.
5. **Hardcoding numbers in Vue templates instead of tested utilities**: Always keep textbook math in `utils/ch<NN>Economy.ts` with Vitest coverage so SVG charts and summary tables never drift out of sync.
6. **Using Nuxt UI v4-only components on Nuxt 3**: This repo runs `@nuxt/ui@^3` on Nuxt 3 (Tailwind CSS v4). Stick to standard Nuxt UI v3 components (`UButton`, `UBadge`, `UCard`, `USlider`, `UTabs`, `UAccordion`, `UAlert`, `UTooltip`, `UModal`, `USlideover`, `UDropdownMenu`, `UProgress`, `UIcon`, `UInput`, `USelect`, `UTable`).
7. **Assuming the learner has read Mankiw's textbook or exposing textbook mappings**: Never jump straight into sliders, character names, or 「課本設定」 without a self-contained background story, and never display textbook page numbers (`pp. 89–110`), figure/table numbers (`Figure 1`, `Table 2`), section codes (`5-1a`), or `Mankiw` citations in the rendered UI.
8. **Desktop-only layouts that break on mobile**: Never use unprefixed `grid-cols-3+` (or `grid-cols-2` for wide cards), bare `p-6 sm:p-8` section padding, fixed pixel widths (e.g., `w-[500px]`), `< 10px` SVG labels, or unwrapped wide tables/button bars that cause horizontal overflow or unreadable text on `375px` mobile screens.
9. **Forcing a fixed section/component count (e.g., always 6)**: Do not cram unrelated models into one component or pad a short chapter just to match previous chapters. Let the chapter's actual concepts determine how many sections are built, and set `interactiveCount` to match.
10. **Writing light-mode-only cards or hardcoded SVG axes/grids**: Never leave bare `bg-white`, `text-slate-900`, `border-stone-200`, or hardcoded `#334155` / `#e2e8f0` / `#ffffff` SVG attributes without `dark:` variants or `var(--econ-svg-*)` tokens.
