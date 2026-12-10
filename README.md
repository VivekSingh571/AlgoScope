# AlgoScope — Interactive Algorithm & Data Structure Studio

[![Live Demo](https://img.shields.io/badge/Live_Demo-algo--scope--xi.vercel.app-4f46e5?style=for-the-badge&logo=vercel&logoColor=white)](https://algo-scope-xi.vercel.app)
[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**AlgoScope** is an interactive, deterministic algorithm visualization and benchmarking studio featuring **28 algorithms** across **Sorting**, **Graph Pathfinding & 1D Searching**, and **Binary Search Tree (BST) Traversals**.

Built with a **frame-by-frame step generator architecture**, AlgoScope decouples algorithm execution from UI rendering—enabling forward/backward step scrubbing, live synchronized pseudocode tracing, Web Audio frequency sonification, and real-time **Side-by-Side Algorithm Races** on identical datasets and weighted terrain maps.

> **Live Deployment:** [https://algo-scope-xi.vercel.app](https://algo-scope-xi.vercel.app)

---

## Key Engineering Highlights

* **Deterministic Step-Snapshot Engine:** Instead of coupling `setTimeout` loops directly inside sorting or graph loops, every algorithm compiles a pure, immutable sequence of `AnimationStep`, `GridStep`, or `TreeStep` snapshots upfront. This guarantees **O(1) random-access timeline scrubbing**, single-frame stepping (`←` / `→`), and uninterrupted playback even while toggling themes mid-run.
* **Side-by-Side Algorithm Race Mode:** Run two algorithms head-to-head on the exact same input array or 2D terrain grid (e.g., *Quick Sort vs. Merge Sort* or *A\* Search vs. Dijkstra's Shortest Path*) with real-time comparison counters, write metrics, explored-node tallies, and an automated post-race efficiency breakdown.
* **Interactive 2D Graph & Terrain Sandbox:** Drag Start and Target nodes live on the grid, paint walls or 5× weighted terrain cells, generate recursive-backtracker mazes or U-trap bottlenecks, and inspect live $f(n) = g(n) + h(n)$ cell costs.
* **Zero-Overlap BST Layout Engine:** Dynamically computes subtree widths to render balanced or skewed Binary Search Trees without node collisions, supporting live key insertion and dashed temporary thread visualization for **O(1) space Morris Inorder Traversal**.
* **Web Audio API Sonification & Accessibility:** Synthesizes real-time pitch-mapped audio cues proportional to active element values or Manhattan distance to target, paired with a high-contrast colorblind-accessible palette and full Light/Dark studio themes.
* **Shareable Deep-Linked States:** Encodes the active algorithm and race challenger directly into URL query parameters (`?algo=astar&compare=dijkstra`) for one-click sharing.

---

## Implemented Algorithms (28 Total)

| Domain | Algorithms Included | Key Metrics & Visuals |
| :--- | :--- | :--- |
| **Sorting (10)** | Quick Sort, Merge Sort, Heap Sort, Shell Sort, Insertion Sort, Selection Sort, Bubble Sort, Counting Sort, Radix Sort (LSD), Bucket Sort | Spectral height-mapped bars, live array tape, comparison & write counters, auxiliary space & stability metadata |
| **Graphs & Search (10)** | A\* Pathfinding, Dijkstra's Algorithm, Bidirectional BFS, Breadth-First Search (BFS), Depth-First Search (DFS), Beam Search (configurable width $W$), Binary Search, Interpolation Search, Jump Search, Linear Search | Interactive 2D grid (`14×24` to `24×44`), weighted terrain, frontier/visited/path wave animations, $f/g$ heuristic inspection |
| **BST Trees (8)** | Inorder (`L·Root·R`), Preorder (`Root·L·R`), Postorder (`L·R·Root`), Level-Order (BFS), Zigzag Spiral, Boundary Walk, Morris Inorder (`O(1)` space), BST Key Lookup (`O(h)`) | Dynamic SVG edge & thread rendering, live node insertion, call-stack path highlighting, pruned subtree dimming |

---

## Keyboard & Interaction Controls

| Input | Action |
| :--- | :--- |
| `Space` | Play / Pause (or Replay from Step 1 after completion) |
| `←` / `→` | Step backward / forward one frame |
| `R` | Reset visualization to initial frame |
| `M` | Mute / Unmute Web Audio synthesizer |
| **Drag Green / Red Node** | Reposition Start or Target node on the 2D graph |
| **Click / Drag Grid** | Draw or erase obstacle walls on the 2D graph |

---

## Architecture Overview

```text
src/
├── algorithms/
│   ├── sorting.ts          # 10 comparison & non-comparison step generators
│   ├── searching.ts        # 1D array search generators (Binary, Jump, Interpolation, Linear)
│   ├── graphSearch.ts      # 2D grid generators, recursive maze builder & 6 pathfinders
│   └── treeTraversal.ts    # Dynamic BST coordinate layout & 8 traversal/search generators
├── components/
│   ├── VisualizerStage.tsx       # 1D bar stage, live array tape & race comparison engine
│   ├── GraphVisualizerStage.tsx  # Interactive 2D grid canvas, drag handlers & f/g cost overlay
│   └── TreeVisualizerStage.tsx   # Scrollable SVG + node badge tree stage & live key inserter
├── data/
│   └── algorithmMeta.ts    # Pseudocode lines, asymptotic complexities & stability metadata
├── utils/
│   └── soundEngine.ts      # Web Audio API oscillator synthesizer
└── App.tsx                 # Responsive studio shell, extreme-left drawer & URL state sync


## Local Setup

# 1. Clone the repository
git clone [https://github.com/VivekSingh571/algo-visualizer.git](https://github.com/VivekSingh571/algo-visualizer.git)
cd algo-visualizer

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev

## Tech stack

Frontend: React 19, TypeScript, Vite

Styling: Tailwind CSS v4 (data-theme dual-theme architecture)

Icons & Audio: Lucide React, Native Web Audio API

Deployment: Vercel