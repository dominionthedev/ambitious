# Project Prism

Project Prism is an interactive, multi-directional portfolio for exploring projects as small worlds. Instead of a conventional scrolling portfolio, it offers three ways to browse the same project collection:

- **Explorer** — move through a project grid with the keyboard, scroll gestures, the compass, or the minimap.
- **Desktop** — open project windows and switch between them from a dock.
- **Terminal** — inspect projects and filter by technology with commands.

The visual language is inspired by Catppuccin Mocha: atmospheric gradients, soft glass surfaces, project-specific accent colors, and motion that gives each view a sense of depth.

## Stack

- React 19 and TypeScript
- TanStack Start and TanStack Router
- Tailwind CSS 4
- Radix UI primitives and Lucide icons
- Vite, Bun, and Vitest

The project currently uses TanStack Start rather than Astro, despite the original concept notes mentioning Astro.

## Development

Use Bun, which is the package manager represented by the committed lockfile.

```sh
bun install --frozen-lockfile
bun run dev
```

## Quality checks

```sh
bun run lint
bun run test
bun run build
```

## Project data

Project entries live in `src/data/projects.ts`. The same collection powers the Explorer, Desktop, and Terminal modes. Keep project IDs stable because they are used by terminal commands and repository links.

Stars and forks in the current data are manually maintained snapshots, not live GitHub metrics.

## Interaction

Explorer supports arrow keys and WASD, with Q/E/Z/C for diagonals. The compass and minimap provide pointer-based navigation. The scratchpad stores notes in the current browser's local storage.

## Design principles

- Keep the project itself the focus; effects should support hierarchy, not compete with it.
- Preserve keyboard access and visible focus states.
- Respect reduced-motion preferences.
- Treat the three modes as different lenses on one project collection, not separate copies of the data.
