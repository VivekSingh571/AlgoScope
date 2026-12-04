# AlgoScope — Interactive Algorithm & Data Structure Visualizer

An interactive, frame-accurate algorithm visualizer built with **React**, **TypeScript**, and **Tailwind CSS**. Designed around a deterministic **Step-Generator Snapshot Architecture**, AlgoScope decouples algorithm execution from UI rendering to support timeline scrubbing, reverse stepping, live pseudocode tracing, Web Audio sonification, and side-by-side algorithm races.

---

## Key Features

- **28 Algorithms Across 3 Domains:**
  - **10 Sorting Algorithms:** Bubble, Selection, Insertion, Shell, Merge, Quick, Heap, Counting, Radix (LSD), and Bucket Sort.
  - **10 Searching & Weighted Graph Algorithms:** Linear, Binary, Jump, and Interpolation Search (1D arrays), plus BFS, DFS, Dijkstra’s Shortest Path, A\* Search, Beam Search, and Bidirectional BFS (2D weighted grids up to **1,056 nodes**).
  - **8 Binary Search Tree (BST) Operations:** Inorder, Preorder, Postorder, Level-Order (BFS), Zigzag Spiral, Boundary Traversal, Morris Inorder ($O(1)$ space with temporary threaded pointers), and BST Lookup with subtree pruning.
- **Side-by-Side Race Mode:** Pit any two sorting, 1D searching, or graph pathfinding algorithms against each other on the exact same dataset or weighted map with live efficiency comparisons.
- **Interactive Sandbox Controls:**
  - **Graph Map Editor:** Click and drag to draw/erase obstacle walls, drag **Start** and **Target** nodes live, generate **Recursive Backtracker Mazes** or **U-Trap Bottlenecks**, and inspect live $f(n) = g(n) + h(n)$ heuristics.
  - **Dataset Presets:** Test edge cases instantly with *Random*, *Nearly Sorted*, *Reverse Sorted*, and *Few Unique* distributions, or enter custom comma-separated values.
  - **Live BST Insertion:** Insert new keys directly into the Binary Search Tree and watch the Inorder-spaced layout update without node collisions.
- **Live Execution Telemetry:** Synchronized pseudocode line highlighting, Big-O time/space complexity profiles, comparison/write counters, and Web Audio API pitch sonification.

---

## Architecture: The Step-Generator Pattern

Instead of mutating UI state inside asynchronous loops with `sleep()` timers, every algorithm runs purely on a cloned data structure and emits an immutable timeline of state snapshots (`AnimationStep[]`, `GridStep[]`, or `TreeStep[]`):

```text
Pure Algorithm Generator  ──▶  Step[] Snapshot Timeline  ──▶  Playback Engine
(Sorting / Graph / BST)        (Array/Grid state, active      (Play, Pause, Scrub,
                                pseudocode line, counters)     Step Back/Forward, Audio)