
# AI Architect Lab 🧪

**AI Architect Lab** is an elite computational thinking sandbox designed to bridge the gap between block-based visual programming and high-fidelity architectural design. Unlike traditional "toy" block editors, this lab leverages the **Gemini 3.0 API** to critique your logical structures against 2026 senior-engineer standards.

![Logo](https://img.shields.io/badge/Architect-Lab-blueviolet?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11-blue?style=for-the-badge&logo=python)
![Gemini](https://img.shields.io/badge/Gemini-3.0_Pro-orange?style=for-the-badge&logo=google)
![Version](https://img.shields.io/badge/version-1.1.0-green?style=for-the-badge)

## 🚀 Features

- **Visual Logic Mapping**: A high-density workspace where code structures are visualized as architectural blocks.
- **Native Python Execution**: Powered by Pyodide, your code runs directly in the browser with standard library support.
- **AI Logic Insight**: Instant markdown explanations of complex code blocks via `gemini-3-flash-preview`.
- **Senior Architect Critique**: Advanced reasoning from `gemini-3-pro-preview` that scores your code for scalability and edge-case resilience.
- **The Pathways System**: Curated lessons that track mastery using spaced repetition logic and cognitive load balancing.
- **Mastery Dashboard**: Track your XP across Syntax, Logic, Algorithms, and Debugging skills.
- **Flow Lines** *(1.1.0)*: solid grey arrows show **control flow** (run order); dashed, animated amber arrows show **approximate data flow**: from the nearest block above that defines a name to each block that reads it. Quoted text, string/comment blocks, loop variables and function params are ignored; scopes and conditional definitions are not analysed yet (see AST roadmap step 2). Lines follow the grid with rounded corners. A legend sits bottom-left.
- **AST View** *(1.1.0)*: the Code view has **Python | AST** tabs. The AST is parsed by Python's own `ast` module (via Pyodide) and shown as a foldable tree; `Store` = name assigned, `Load` = name read. Syntax errors show line and column. See [ADR 0001](docs/adr/0001-parse-ast-with-pyodide.md).

## 🛠️ How To Use

1. **Build**: Drag blocks from the **Toolbox** (left) onto the **Workspace**. 
2. **Connect**: Drop blocks into "sockets" (expressions) or "nested areas" (statement bodies).
3. **Run**: Hit the **Run** button to execute the generated Python code in the terminal.
4. **Critique**: Use the **Architect Critique** button to have an AI Senior Engineer review your work.
5. **Pathways**: Open the **Pathways** browser to start guided lessons and earn Skill Points (XP).

## 📥 Installation

This project is a high-performance ES module application.

### Prerequisites
- Node.js 20+
- A Google Gemini API key in `.env.local` as `GEMINI_API_KEY=...` (Vite exposes it as `process.env.API_KEY`).
  Note: without a key the app currently fails to load; any placeholder value lets it run without AI features.

### Local Development
```bash
git clone https://github.com/BoldFaceType/BlocklyPython-AI.git
cd BlocklyPython-AI
npm install
echo "GEMINI_API_KEY=your-key" > .env.local
npm run dev        # http://localhost:3000
npm test           # type check + unit tests (node --test, uses the pyodide npm package)
npm run build      # production build
```

## 🗂️ Project Layout

```
App.tsx                      state, block-to-code generation (string templates), toolbar wiring
components/                  UI: Workspace, Block, Connectors (flow lines), CodeView (Python | AST), Toolbox, ...
services/pyodideService.ts   loadPyodide, runPythonCode, parseToAst
services/astParser.ts        AST script, run in an isolated namespace (Node-testable)
utils/dataFlow.ts            approximate data-flow edges for the dashed lines
tests/                       node:test unit tests
services/geminiService.ts    AI Logic Insight / Architect Critique
constants.ts                 block definitions, lessons, themes
docs/adr/                    architecture decision records
```

## 🔀 Data Flow

```
blocks (WorkspaceBlock tree)
   │ genCodeRecursive (templates)
   ▼
Python source ──────────────► CodeView: Python tab
   │ parseToAst (Pyodide ast.parse -> JSON)
   ├────────────────────────► CodeView: AST tab / SyntaxError banner
   │ runPythonCode (Pyodide)
   ▼
OutputConsole
```

### AST roadmap
1. Parse generated code into an AST view *(done, 1.1.0)*
2. Drive data-flow lines from AST `Store`/`Load` names instead of regex
3. Build an AST from blocks (replace string templates with typed nodes + printer)
4. Code-to-blocks import (paste Python, get blocks)

## 📐 Lessons Schema

The Pathways system is powered by a robust JSON-based schema defined in `types.ts`. You can contribute new lessons by following this structure:

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier (kebab-case). |
| `title` | `string` | Human-readable lesson name. |
| `difficulty` | `enum` | Beginner, Intermediate, or Advanced. |
| `pedagogy` | `Object` | Skills targeted, Learning Outcomes, and Estimated Minutes. |
| `metrics` | `Object` | Target block count for "Efficiency" scoring. |
| `quiz` | `Object` | Active recall question, options, and explanation. |
| `validation` | `Object` | Expected stdout (Regex) or Code-containment rules. |

### Example Lesson Definition
```typescript
{
  id: 'loops-101',
  title: 'Infinite Possibilities',
  difficulty: 'Beginner',
  pedagogy: {
    skills: [Skill.CONTROL_FLOW, Skill.LOGIC],
    learningOutcomes: ['Understand while-loop termination', 'Avoid infinite loops'],
    estimatedMinutes: 5
  },
  metrics: { targetBlockCount: 2, idealLoC: 3 },
  validation: { expectedOutput: '1\n2\n3\n4\n5' }
}
```

## 🔒 Deployment & Security Notes

- **Do not deploy a build with a private Gemini key.** Vite inlines `GEMINI_API_KEY` into the browser bundle, so anyone can read it. Use a server-side proxy before any public deployment.
- **AI responses are rendered as HTML without sanitizing** (`components/AiModal.tsx`). Sanitize (e.g. DOMPurify) before public deployment.
- Use `npm ci` with the committed `package-lock.json` for reproducible installs.

## 📸 Screenshots

**Workspace with control-flow and data-flow lines**

![Workspace UI](docs/workspace.png)

**AST view**

![AST view](docs/ast-view.png)

**Pathways**

![Pathways Browser](docs/pathways.png)

## ⚖️ License

Distributed under the MIT License. See `LICENSE` for more information.
