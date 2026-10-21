// Add a project here and it appears everywhere: worlds, desktop, terminal.
// Data sourced from https://github.com/dominionthedev — keep stars/forks in sync manually.
export type Project = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  accent: "mauve" | "peach" | "teal" | "sky" | "pink" | "green" | "yellow" | "red" | "lavender";
  year: number;
  stars: number;
  forks: number;
};

export const projects: Project[] = [
  { id: "loom", name: "Loom", tagline: "Where execution thinks", description: "Weave your development workflow. Loom lets you compose your dev workflow as threads that the runtime can reason about, not just shell scripts that fire and forget.", stack: ["Go", "CLI"], accent: "mauve", year: 2026, stars: 1, forks: 0 },
  { id: "lean", name: "Lean", tagline: "Env files, managed smartly", description: "A smart tool for managing your env files — keep every environment in shape without the copy-paste drift.", stack: ["Go", "CLI"], accent: "peach", year: 2026, stars: 3, forks: 0 },
  { id: "finite", name: "Finite", tagline: "Programmable SVG design", description: "A programmable SVG design library for Go. Describe art as code and let the renderer do the drawing.", stack: ["Go", "SVG"], accent: "teal", year: 2026, stars: 3, forks: 0 },
  { id: "runbox", name: "Runbox", tagline: "Not a container, not a VM", description: "macOS-only dev-box isolation. Sandboxes your development environment without the weight of containers or virtual machines.", stack: ["Rust", "macOS"], accent: "sky", year: 2026, stars: 2, forks: 0 },
  { id: "aether", name: "Aether", tagline: "A terminal from the void", description: "A terminal from the void — a TypeScript take on what a terminal can feel like.", stack: ["TypeScript"], accent: "pink", year: 2026, stars: 0, forks: 0 },
  { id: "ollacloud", name: "Ollacloud", tagline: "Ollama Cloud, no install", description: "Use Ollama Cloud without downloading Ollama. Talk to cloud-hosted models straight from your own tooling.", stack: ["Go", "AI", "API"], accent: "green", year: 2026, stars: 4, forks: 0 },
  { id: "panewatch", name: "Panewatch", tagline: "Know when your tmux pane finishes", description: "Notifies you when a command in a tmux pane you're not currently looking at finishes, fails, or stalls waiting on you — any session, any window. Click the notification to jump straight to the pane.", stack: ["Go", "tmux", "terminal-notifier"], accent: "yellow", year: 2026, stars: 0, forks: 0 },
  { id: "termfx", name: "Termfx", tagline: "UI-grade motion for terminal UIs", description: "UI-grade motion and treatment for terminal UIs — animations and effects that make TUIs feel like real interfaces.", stack: ["Go", "TUI"], accent: "red", year: 2026, stars: 0, forks: 0 },
  { id: "drop", name: "Drop", tagline: "A virtual screen for the terminal", description: "A terminal screen toolkit for Go: abstractions for constructing, composing, manipulating and rendering a virtual screen onto a terminal.", stack: ["Go", "TUI"], accent: "lavender", year: 2026, stars: 0, forks: 0 },
  { id: "leak", name: "Leak", tagline: "Terminal control for Go", description: "A Go library for interacting with and controlling the terminal — the low-level layer beneath the TUI work.", stack: ["Go", "TUI"], accent: "mauve", year: 2026, stars: 0, forks: 0 },
  { id: "mushmellow", name: "Mushmellow", tagline: "Deterministic, local-first orchestration", description: "A deterministic, local-first orchestration runtime for development workflows. Same inputs, same outputs, no cloud required.", stack: ["Go", "Runtime"], accent: "peach", year: 2026, stars: 0, forks: 0 },
  { id: "genflow", name: "Genflow", tagline: "Flow-based reasoning in Go", description: "A lightweight Go library for building flow-based reasoning and decision systems.", stack: ["Go"], accent: "teal", year: 2026, stars: 0, forks: 0 },
  { id: "sheme", name: "Sheme", tagline: "Shell themes from wondertone", description: "A Go library that creates themes for shells using wondertone — generate a consistent palette for your whole prompt.", stack: ["Go", "Themes"], accent: "sky", year: 2026, stars: 0, forks: 0 },
  { id: "timeline-nvim", name: "Timeline.nvim", tagline: "Git-like history for single files", description: "Git-like history for individual files in Neovim — scrub back through a file's past without leaving your editor.", stack: ["Lua", "Neovim"], accent: "pink", year: 2026, stars: 1, forks: 0 },
  { id: "neobar", name: "Neobar", tagline: "An activity bar for Neovim", description: "A little VSCode-like activity bar for Neovim — familiar navigation without leaving the terminal.", stack: ["Lua", "Neovim"], accent: "green", year: 2026, stars: 0, forks: 0 },
  { id: "crontask", name: "Crontask", tagline: "Automations via crontab & launchd", description: "Laptop automations via crontab (Linux) and launchd (macOS) — one tool, both platforms.", stack: ["Go", "CLI"], accent: "yellow", year: 2026, stars: 0, forks: 0 },
  { id: "git-yazi", name: "Git.yazi", tagline: "Git status in your file manager", description: "A Yazi plugin that shows Git file status as linemode, right inside the file manager.", stack: ["Lua", "Yazi"], accent: "red", year: 2026, stars: 0, forks: 0 },
  { id: "odd", name: "Odd", tagline: "A weird way to use the filesystem", description: "A weird way to deal with the filesystem — an intentionally strange take on file handling.", stack: ["Rust"], accent: "lavender", year: 2026, stars: 0, forks: 0 },
  { id: "site", name: "Site", tagline: "A tour, not a resume", description: "A tour, not a resume — a personal site built to be walked through rather than skimmed.", stack: ["CSS"], accent: "mauve", year: 2026, stars: 0, forks: 0 },
  { id: "alfig", name: "Alfig", tagline: "One config, every format", description: "Unified config library — TOML, JSON, YAML and CONF, interchangeably. Read and write whichever format the project uses.", stack: ["Python"], accent: "peach", year: 2026, stars: 3, forks: 0 },
  { id: "sensible", name: "Sensible", tagline: "Reusable Go helpers", description: "Reusable Go helpers — the small functions every project ends up rewriting, collected once.", stack: ["Go"], accent: "teal", year: 2026, stars: 0, forks: 0 },
  { id: "dotfiles", name: "Dotfiles", tagline: "My config files", description: "My config files — the Lua-salted setup behind my daily editor and shell.", stack: ["Lua"], accent: "sky", year: 2026, stars: 1, forks: 0 },
  { id: "skills", name: "Skills", tagline: "Abandoned agent skills", description: "My abandoned AI agent skills — a graveyard of experiments, kept for the ideas worth resurrecting.", stack: ["Python"], accent: "pink", year: 2026, stars: 1, forks: 0 },
];

export const repoUrl = (p: Project) => `https://github.com/dominionthedev/${p.id === "timeline-nvim" ? "timeline.nvim" : p.id === "git-yazi" ? "git.yazi" : p.id}`;
