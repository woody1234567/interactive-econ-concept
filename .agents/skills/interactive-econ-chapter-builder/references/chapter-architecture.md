# Chapter Architecture & Conventions Reference

Use **`components/ChapterPageShell.vue`** for every chapter page, and reference **Chapter 3 / Chapter 4** for economic model structure and SVG lab patterns.

## Directory & Naming Conventions

Replace `<N>` with the unpadded chapter number (e.g., `5`) and `<NN>` with the zero-padded 2-digit number (e.g., `05`):

```text
utils/
  └── ch<NN>Economy.ts                 # Pure TypeScript economic models & formatters
tests/
  └── ch<NN>Economy.test.ts            # Vitest tests verifying textbook figures/tables
components/
  ├── ChapterPageShell.vue             # Shared Nuxt UI chapter shell (banner, progress, sticky desktop sidebar, sticky mobile bar + USlideover)
  └── chapters/
      └── ch<NN>/
          ├── <Topic1>.vue             # Intro / hook section
          ├── <Topic2>.vue             # Core interactive diagram / lab
          ├── ...
          └── Chapter<N>Assessment.vue # Flashcards + Quick Check MC + Problems
pages/
  └── chapters/
      └── <N>.vue                      # Uses <ChapterPageShell> + section components
```

### Canonical Reference Files
- Shared chapter shell: `components/ChapterPageShell.vue`
- Theme tokens: `app.config.ts` & `assets/css/main.css`
- Math & logic: `utils/ch04Economy.ts` (and `utils/ch03Economy.ts`)
- Unit tests: `tests/ch04Economy.test.ts`
- Page shell usage: `pages/chapters/4.vue`
- Interactive labs: `components/chapters/ch04/*.vue`

---

## Chapter Page Shell (`<ChapterPageShell>`)

Every `pages/chapters/<N>.vue` should use `<ChapterPageShell>` instead of duplicating header/sidebar markup:

```vue
<script setup lang="ts">
import Topic1Lab from '~/components/chapters/ch05/Topic1Lab.vue'
import Chapter5Assessment from '~/components/chapters/ch05/Chapter5Assessment.vue'

useHead({
  title: 'Chapter 5：彈性與其應用 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch05')

const sections = [
  { id: 'sec-topic1', label: '需求彈性與直覺' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch05"
    part-label="Part II · How Markets Work · Chapter 5"
    title-zh="彈性與其應用"
    subtitle-en="Elasticity and Its Application"
    :sections="sections"
  >
    <Topic1Lab @complete="markSectionComplete('sec-topic1')" />
    <Chapter5Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
```

---

## Learning Progress Integration (`useLearningProgress`)

Every chapter uses `composables/useLearningProgress.ts` with its zero-padded chapter key (`'ch05'`, `'ch06'`, ...):

- Each section component emits `defineEmits<{ (e: 'complete'): void }>()` when the learner interacts with sliders/cards/quizzes.
- The chapter page binds `@complete="markSectionComplete('sec-<id>')"`.
- The assessment component calls `saveQuizAnswer(qId, optionId, nextCorrect)` to persist quiz answers in `localStorage`.
- **Do not write directly to `window.localStorage` in components** — keep all persistence inside `useLearningProgress` so a future Nitro `/api/progress` backend can swap in cleanly.

---

## Nuxt UI v3, Styling & SVG Guidelines

### Semantic Color Palette (`app.config.ts`)
This repo runs **Nuxt UI v3 (`@nuxt/ui@^3`)** + **Tailwind CSS v4** with light mode pinned as default (`colorMode.preference: 'light'`):

| Nuxt UI Color | Tailwind Token | Economic Meaning |
| :--- | :--- | :--- |
| `primary` | `indigo` | Primary accent, demand curve / main learner action |
| `secondary` / `warning` | `amber` | Secondary producer / supply curve / highlight |
| `success` | `emerald` | Equilibrium, positive gain, correct quiz answer |
| `error` | `rose` | Disequilibrium, deadweight loss, shortage/surplus alert, wrong answer |
| `neutral` | `stone` | Page canvas (`bg-stone-50`), cards (`bg-white border border-stone-200 rounded-2xl shadow-sm`) |

### Recommended Nuxt UI Component Mapping (for Ch05+ & new features)
- **Buttons & Presets**: `<UButton>` (`color="primary" | "secondary" | "success" | "error" | "neutral"`, `variant="solid" | "soft" | "outline" | "ghost"`). Always include a **"重設預設值"** `<UButton icon="i-lucide-rotate-ccw" variant="soft" color="neutral" size="xs">` in customizable labs.
- **Status Pills & Section Tags**: `<UBadge>` (`variant="subtle" | "soft" | "solid"`).
- **Sliders / Parameter Controls**: `<USlider v-model="val" :min="..." :max="..." :step="..." color="primary" />` (or legacy `.econ-slider` / `.econ-slider-amber` / `.econ-slider-emerald` classes from `assets/css/main.css` if custom native range styling is preferred).
- **View / Scenario Switchers**: `<UTabs>` for switching between economic models, real-world cases, or policy scenarios.
- **Expandable Solutions & FYI Boxes**: `<UAccordion>` for Problems & Applications step-by-step solutions; `<UAlert>` for economic intuition callouts, Case Study takeaways, and disequilibrium diagnoses.
- **Term Definitions & Feedback**: `<UTooltip>` / `<UPopover>` for inline economics glossary hints; `useToast()` for reset/completion notifications.
- **Icons**: Prefer `<UIcon name="i-lucide-..." />` and Nuxt UI `icon="i-lucide-..."` props (bundled locally via `@iconify-json/lucide` for offline/SSG builds). Legacy `lucide-vue-next` imports in Ch01–04 remain supported.

### Interactive SVGs
- Always keep economic charts as custom responsive SVGs inside a clean card container (`rounded-xl border border-stone-200 bg-stone-50/40 p-3 sm:p-4`).
- Use explicit `viewBox` (e.g., `0 0 320 220` or `0 0 400 260`) with `w-full h-auto max-w-full select-none`.
- Always label axes with units, mark key intercepts/equilibria with dashed guide lines, keep SVG text legible on mobile (`>= 11px` in a `320`–`480` wide `viewBox`), and keep all curve coordinates driven by tested pure functions in `utils/ch<NN>Economy.ts`.

### Responsive Design Standards (響應式設計規範)
All chapter components must be designed **mobile-first** so learners get a smooth, overflow-free experience on phones (`375px`), tablets (`768px`), and desktops (`1280px+`):

- **Section Cards & Headers**:
  - Use responsive container padding (`p-4 sm:p-6` or `p-4 sm:p-6 lg:p-8`; never bare `p-6 sm:p-8`) and responsive headings (`text-lg sm:text-xl`).
  - Stack section headers with action buttons (e.g., title + "重設預設值" `UButton`) on mobile: `flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3`.
  - Anchor offset is handled globally in `assets/css/main.css` (`section[id]` clears both the sticky site header and `<ChapterPageShell>`'s sticky mobile chapter bar).
- **Adaptive Grids & Split Labs**:
  - Control panel + SVG chart splits: `grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6` (or `grid-cols-1 lg:grid-cols-2`).
  - KPI / summary metric cards and flashcards: `grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4`.
  - Never use unprefixed `grid-cols-3` or higher (`grid-cols-1 sm:grid-cols-3` instead). Reserve bare `grid-cols-2` only for compact 2-up numeric tiles.
  - Always include `min-w-0` on grid/flex children containing SVGs, tables, or long text so they shrink properly instead of forcing horizontal page scroll.
- **Tables & Overflow Prevention**:
  - Wrap every schedule, payoff matrix, or comparison table (`<table>` / `<UTable>`) inside `<div class="w-full overflow-x-auto">`.
  - Never apply hardcoded pixel widths (e.g., `w-[520px]`, `min-w-[240px]` without `sm:` prefix) to outer cards or chart wrappers.
- **SVGs on Mobile**:
  - Use `w-full h-auto max-w-full select-none` with an explicit `viewBox`.
  - Keep SVG label text `>= 10px` (prefer `11px`–`12px` in `320`–`480` viewBoxes; avoid `text-[8px]`/`text-[9px]`).
  - For small secondary/illustration SVGs placed in a stacked grid on mobile, cap width with `max-w-[240px] mx-auto md:max-w-none`.
- **Touch-Friendly Controls & Navigation**:
  - Wrap scenario/preset `<UButton>` groups with `flex flex-wrap gap-2`.
  - Keep `<USlider>` / `.econ-slider` range inputs full-width (`w-full`) with clear numeric labels above them (`flex flex-wrap items-center justify-between gap-2`).
  - `<UTabs>` uses global responsive defaults in `app.config.ts` (`list: 'overflow-x-auto max-w-full'`, `trigger: 'shrink-0'`, `label: 'whitespace-nowrap'`) so tabs remain readable and horizontally scrollable on phones without truncating Chinese labels. Keep tab labels concise regardless.

### Self-Contained Narrative Story Box Pattern
Every major teaching section or interactive lab should open with a concise **背景故事 / 情境故事** block before the controls so learners who have never read Mankiw's textbook still have complete context:

```html
<div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 p-4 text-xs sm:text-sm leading-relaxed text-slate-700">
  <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
    背景故事 · 具體情境標題
  </div>
  用 2–4 句白話交代真實生活情境、登場人物與核心矛盾，再引出下方的經濟學模型與互動實驗。
</div>
```

- Use `border-amber-400 bg-amber-50/60` (or `border-indigo-400 bg-indigo-50/50` / `border-emerald-400 bg-emerald-50/50` / `border-rose-400 bg-rose-50/50`) to match the section's semantic tone.
- **No Textbook Mapping in UI**: Never include textbook page numbers (`pp. 89–110`), figure/table numbers (`Figure 1`, `Table 2`), textbook sub-section codes (`5-1a`), or `Mankiw` citations in eyebrow headers, subtitles, flashcards, or body copy. Write all titles and explanations so a beginner who has never touched a textbook can understand them directly.

---

## Registration Checklist

### 1. `data/chapters.ts`
Add or update the chapter entry in `CHAPTERS`:

```ts
{
  number: 5,
  part: 'Part II: 市場如何運作 (How Markets Work)',
  titleZh: '彈性與其應用',
  titleEn: 'Elasticity and Its Application',
  description: '...',
  status: 'available',
  estimatedMinutes: 40, // scale with chapter length and section count
  interactiveCount: <N_SECTIONS> // match actual component count; do not default to 6
}
```

### 2. `nuxt.config.ts`
Add the new route to `nitro.prerender.routes`:

```ts
nitro: {
  prerender: {
    routes: ['/', '/chapters/1', '/chapters/2', '/chapters/3', '/chapters/4', '/chapters/5']
  }
}
```
