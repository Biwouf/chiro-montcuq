## Changements techniques

- Créer une branche par sujet dans un worktree depuis origin/main. Préserver les travaux en cours dans les autres dossiers.
- Suivre le [parcours de PR](README.md#changements-techniques). Tester en local selon le changement, pousser la branche et ouvrir une PR en brouillon vers main. Pousser les corrections sur cette même branche.
- Donner le lien de la PR et les résultats des contrôles. Attendre la validation de l’utilisateur avant de passer la PR en revue et de fusionner. Ne pas pousser directement sur main.
- Vérifier la préproduction après la fusion. Les contenus éditoriaux passent par /admin.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
