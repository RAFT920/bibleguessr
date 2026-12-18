<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project types

Define new project-specific TypeScript types, interfaces, and component props in `src/types`. Group game types by feature in `src/types/game` and component props in `src/types/components`. Use `import type` with the `@/types/...` alias in application code.

## Interface localization

- Use Ukrainian (`uk`) as the default interface language when the visitor has no valid saved preference. Save and restore the visitor's selection in `localStorage` under `bibleguessr:language`.
- Show official two-letter language codes in the language selector, such as `en`, `uk`, and `ru`.
- Translate interface copy in the dictionaries under `src/features/language`. Keep the BibleGuessr brand and the names of Bible translations as written.
- Keep Bible translation selection independent of the interface language. The selected Bible translation controls verse text, book names, and Bible references in the answer fields and results.
