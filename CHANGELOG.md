
# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2026-12-12
### Added
- **AST View**: Code view has Python | AST tabs. `parseToAst()` parses generated code with Python's `ast` module in Pyodide and shows a foldable tree with line numbers and Store/Load highlighting; syntax errors show line and column. Copy exports AST JSON. ([ADR 0001](docs/adr/0001-parse-ast-with-pyodide.md))
- **Data-flow lines (approximate)**: dashed, animated amber arrows from the nearest earlier block that defines a name (variable, for-loop var, def) to each block that reads it, labeled with the name. Ignores quoted text, string/comment blocks, loop vars and function params; no full scope analysis yet. Logic in `utils/dataFlow.ts`. Legend at bottom-left; animation respects reduced motion.
- **Tests**: `npm test` now runs `tsc` plus `node --test` (AST isolation and data-flow cases); `pyodide` added as a devDependency; `package-lock.json` committed.
- `docs/adr/` for architecture decisions; README sections for layout, data flow and AST roadmap; real screenshots.

### Changed
- **Flow arrows** run top to bottom (bottom edge to top edge), matching code order, and follow the 20px grid with rounded corners, detouring beside blocks instead of under them.
- **Toolbar**: "Toggle UI" is now "Code"/"Blocks"; Save, Load, Theme, Clear show labels and tooltips.
- **Reset split**: "Clear" removes blocks only; "Reset progress" wipes lessons and skill points only, each with its own confirm.
- **Export** downloads `architect-lab-YYYY-MM-DD.json` instead of opening a tab; Load can re-pick the same file.
- **Toolbox**: only I/O, Variables and Control start open, block counts on headers, tighter spacing; clicked blocks stagger instead of stacking.
- Copy in Code view no longer shows an alert.
- README install steps corrected for Vite (`npm run dev`, `GEMINI_API_KEY` in `.env.local`).

### Fixed
- **Light theme**: toolbar and AI modal surfaces use theme variables (`--surface`, `--surface-hover`); font `@import` moved to the top of the style block; dead `/index.css` link removed.
- **Contrast**: green, amber and lime blocks darkened to -700 shades.

### Security
- AST parsing runs in an isolated Python namespace, so opening the AST tab never changes the learner's globals (`services/astParser.ts`).

### Known issues
- Starting a lesson replaces the workspace without a confirm.
- Empty inputs emit placeholder code (e.g. `def my_function(arg1, arg2):`).
- Missing `GEMINI_API_KEY` stops the app from loading.
- Vite inlines `GEMINI_API_KEY` into the client bundle, and AI responses render as unsanitized HTML: do not deploy publicly until both are fixed.
- sky, cyan, emerald, teal and gray blocks still fail text contrast; LessonOverlay/LessonBrowser are not yet light-theme aware.

## [1.0.0] - 2024-05-24
### Added
- **Core Engine**: Real-time Python execution via Pyodide 0.26.1.
- **AI Integration**: Gemini 3.0 Pro & Flash integration for "Logic Insight" and "Architect Critique".
- **Visual Workspace**: Block-based drag-and-drop editor with nested structures and expression sockets.
- **Pedagogy**: Lesson Pathway system with active recall quizzes and efficiency metrics.
- **Theming**: Support for VSCode Dark, Monokai, Dracula, and Light themes.
- **Persistence**: LocalStorage-based progress tracking and JSON project export/import.
- **Mastery**: XP and skill-based progression tracking for Spaced Repetition.

### Changed
- Refined logo branding from "AL" to "AI" for clarity.
- Optimized block-to-code generation recursion for high-density logic.
