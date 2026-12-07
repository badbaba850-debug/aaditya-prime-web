# Updates (Design unchanged)

1. Marking: JEE +4 / -1, NEET +4 / -1  -> single source: `src/lib/marking.ts`
   (used by scoring, exam screen, test list, result page and mock test data).
2. Timer 0 => Auto Submit (`src/components/CbtExamClient.tsx`)
   - wall-clock deadline (background tab / phone lock me bhi sahi), double-submit guard,
     latest answers always saved, "Time Up" overlay, then redirect to result.
3. Result page (`src/components/ResultViewClient.tsx`)
   - Subject-wise marks (+correct x4 - wrong x1 = net) aur
   - Weak Chapters card (chapter marks < 50%, sabse weak pehle).
   - Logic: `computeChapterBreakdown` / `getWeakChapters` in `src/lib/examUtils.ts`.

Run: `pnpm install && pnpm dev`
