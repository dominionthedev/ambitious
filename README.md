# Project Prism

Project Prism is an interactive, multi-directional portfolio for exploring projects as small worlds. Instead of a conventional scrolling portfolio, it offers three ways to browse the same project collection:

- **Explorer** — move through a project grid with the keyboard, scroll gestures, the compass, or the minimap.
- **Desktop** — open project windows and switch between them from a dock; double-click a project to enter its world.
- **Terminal** — inspect projects and filter by technology with commands; use `enter <id>` to open a project world.

The visual language is inspired by Catppuccin Mocha, with atmospheric lighting, layered glass, project-specific accents, and motion that gives navigation a sense of depth. Entering a project opens a dedicated world with its own visual treatment, overview, live repository metadata, README, and available Markdown documentation.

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

Project descriptions and stack labels are maintained in `src/data/projects.ts`. When a project world opens, Prism loads its README, repository metadata, and Markdown documents from GitHub. Live stars, forks, and primary language are shown when the GitHub API is available; the local project data remains the fallback.

## Interaction

Explorer supports arrow keys and WASD, with Q/E/Z/C for diagonals. The compass and minimap provide pointer-based navigation. The scratchpad stores notes in the current browser's local storage.

## Project worlds

Each project world has three sections:

- **Overview** — project description, stack, and a short preview of the repository README.
- **README** — a readable view of the project's README, including common Markdown formatting, code blocks, links, and images.
- **Docs** — Markdown and text documents discovered in the repository tree, with links back to their source files.

Worlds share a common interaction shell, but project-specific accents and art-direction classes let terminal tools, creative projects, and isolated/system tools have different atmospheres. Repository content is fetched client-side from GitHub, so the experience depends on network access and GitHub API rate limits.

## Design principles

- Keep the project itself the focus; effects should support hierarchy, not compete with it.
- Preserve keyboard access and visible focus states.
- Respect reduced-motion preferences.
- Treat the three modes as different lenses on one project collection, not separate copies of the data.
