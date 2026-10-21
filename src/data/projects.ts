// Add a project here and it appears everywhere: worlds, desktop, terminal.
export type Project = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  accent: "mauve" | "peach" | "teal" | "sky" | "pink" | "green" | "yellow" | "red" | "lavender";
  year: number;
};

export const projects: Project[] = [
  { id: "lumen", name: "Lumen", tagline: "Realtime light-field editor", description: "A GPU-accelerated canvas that lets designers paint with light. Shaders compile live as you sketch.", stack: ["WebGPU", "React", "Rust"], accent: "mauve", year: 2026 },
  { id: "tidal", name: "Tidal", tagline: "Event streams, visualised", description: "Watch millions of events flow through your system as currents, eddies and storms.", stack: ["Go", "Kafka", "D3"], accent: "teal", year: 2025 },
  { id: "ember", name: "Ember", tagline: "Tiny CMS, big warmth", description: "A markdown-first content system that boots in 40ms and fits on a floppy.", stack: ["Bun", "SQLite", "HTMX"], accent: "peach", year: 2025 },
  { id: "orbit", name: "Orbit", tagline: "Spatial task manager", description: "Tasks orbit their goals. Gravity pulls urgent work to the centre of your day.", stack: ["Three.js", "TypeScript"], accent: "sky", year: 2024 },
  { id: "petal", name: "Petal", tagline: "Generative garden", description: "L-system flora that grows from your commit history, one branch per merge.", stack: ["Canvas", "Python"], accent: "pink", year: 2024 },
  { id: "moss", name: "Moss", tagline: "Offline-first notes", description: "CRDT notes that sync whenever two devices whisper to each other.", stack: ["Yjs", "Tauri"], accent: "green", year: 2023 },
  { id: "sol", name: "Sol", tagline: "Solar energy forecaster", description: "Predicts rooftop output from cloud imagery with a tiny on-device model.", stack: ["ONNX", "Svelte"], accent: "yellow", year: 2023 },
  { id: "flare", name: "Flare", tagline: "Incident war-room", description: "One screen for alerts, logs and the humans fixing them, at 3am.", stack: ["Elixir", "Phoenix"], accent: "red", year: 2022 },
  { id: "drift", name: "Drift", tagline: "Ambient music engine", description: "Procedural soundscapes that shift with weather and time of day.", stack: ["WebAudio", "Tone.js"], accent: "lavender", year: 2022 },
];
