# ADR 0001: Parse generated code into an AST with Pyodide's `ast` module

- Status: Accepted
- Date: 2026-12-12

## Context
Code generation is string templating (`BLOCKS[type].template` filled by `genCodeRecursive` in
`App.tsx`). Expression fields are free text, so the app has no structured view of the program.
We want learners to see how Python reads their code, catch syntax errors before Run, and lay
the groundwork for exact data-flow lines (step 2), a blocks-to-AST builder (step 3) and
code-to-blocks import (step 4).

## Decision
Parse the generated Python with CPython's own `ast` module running in Pyodide, which the app
already loads to run code. `parseWithPyodide()` in `services/astParser.ts` runs the parse script in
a fresh throwaway Python dict (so the learner's globals from Run are never read or overwritten),
passes the source in as a value (never spliced into Python source), converts the tree to JSON,
and returns either `{ tree }` or `{ error: { message, line, col } }`. `parseToAst()` in
`services/pyodideService.ts` wraps it. `CodeView` gets a Python | AST tab. Covered by
`tests/astParser.test.ts`.

## Alternatives considered
- JS Python parsers (e.g. tree-sitter-python WASM, filbert, skulpt): new dependency, and the tree
  shape differs from real Python. Rejected under the "new tools need replacement-level
  justification" rule.
- Build an AST from blocks first (step 3): still needs a parser for free-text expressions, so
  the parser comes first either way.

## Consequences
- No new dependencies; the AST matches what Python itself produces (node names match the
  official `ast` docs).
- The AST tab waits for Pyodide to load (first use can take a few seconds; shows a loading line).
- Parsing runs on the main thread; fine for lesson-sized programs, revisit with a worker if
  programs grow large.
