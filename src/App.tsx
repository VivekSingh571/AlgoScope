import { useState, useEffect, useMemo } from 'react';
import {
  Keyboard,
  X,
  Sun,
  Moon,
  Link2,
  Check,
  SlidersHorizontal,
  Swords,
  Shuffle,
  Layers,
} from 'lucide-react';
import type {
  AlgorithmType,
  Category,
  DatasetPreset,
  MapPreset,
  VisualizerConfig,
} from './types/visualizer';
import { ALGORITHM_META } from './data/algorithmMeta';
import VisualizerStage from './components/VisualizerStage';
import GraphVisualizerStage from './components/GraphVisualizerStage';
import TreeVisualizerStage from './components/TreeVisualizerStage';

const ALGO_LIST: Record<
  Category,
  { id: AlgorithmType; label: string; badge: string }[]
> = {
  sorting: [
    { id: 'quick', label: 'Quick Sort', badge: 'O(n log n)' },
    { id: 'merge', label: 'Merge Sort', badge: 'O(n log n)' },
    { id: 'heap', label: 'Heap Sort', badge: 'O(n log n)' },
    { id: 'shell', label: 'Shell Sort', badge: 'O(n log² n)' },
    { id: 'insertion', label: 'Insertion Sort', badge: 'O(n²)' },
    { id: 'selection', label: 'Selection Sort', badge: 'O(n²)' },
    { id: 'bubble', label: 'Bubble Sort', badge: 'O(n²)' },
    { id: 'counting', label: 'Counting Sort', badge: 'O(n + k)' },
    { id: 'radix', label: 'Radix Sort (LSD)', badge: 'O(nk)' },
    { id: 'bucket', label: 'Bucket Sort', badge: 'O(n + k)' },
  ],
  searching: [
    { id: 'astar', label: 'A* Pathfinding', badge: 'Weighted' },
    { id: 'dijkstra', label: "Dijkstra's Search", badge: 'Weighted' },
    { id: 'bidirectional', label: 'Bidirectional BFS', badge: '2-Wave' },
    { id: 'bfs', label: 'Breadth-First (BFS)', badge: 'Shortest' },
    { id: 'dfs', label: 'Depth-First (DFS)', badge: 'Graph' },
    { id: 'beam', label: 'Beam Search', badge: 'Heuristic' },
    { id: 'binary', label: 'Binary Search', badge: '1D O(log n)' },
    { id: 'interpolation', label: 'Interpolation Search', badge: '1D O(log log n)' },
    { id: 'jump', label: 'Jump Search', badge: '1D O(√n)' },
    { id: 'linear', label: 'Linear Search', badge: '1D O(n)' },
  ],
  trees: [
    { id: 'inorder', label: 'Inorder (L·Root·R)', badge: 'Sorted' },
    { id: 'preorder', label: 'Preorder (Root·L·R)', badge: 'DFS' },
    { id: 'postorder', label: 'Postorder (L·R·Root)', badge: 'DFS' },
    { id: 'levelorder', label: 'Level-Order', badge: 'BFS' },
    { id: 'zigzag', label: 'Zigzag Spiral', badge: 'Deque' },
    { id: 'boundary', label: 'Boundary Walk', badge: 'Perimeter' },
    { id: 'morris', label: 'Morris Inorder', badge: 'O(1) Space' },
    { id: 'bst-search', label: 'BST Key Lookup', badge: 'O(h)' },
  ],
};

function buildDataset(size: number, preset: DatasetPreset): number[] {
  if (preset === 'nearly-sorted') {
    const arr = Array.from({ length: size }, (_, i) =>
      Math.round(12 + (i / Math.max(1, size - 1)) * 84)
    );
    for (let s = 0; s < Math.max(1, Math.floor(size * 0.12)); s++) {
      const idx = Math.floor(Math.random() * (size - 1));
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
    }
    return arr;
  }
  if (preset === 'reversed') {
    return Array.from({ length: size }, (_, i) =>
      Math.round(96 - (i / Math.max(1, size - 1)) * 84)
    );
  }
  if (preset === 'few-unique') {
    const vals = [18, 36, 54, 72, 90];
    return Array.from({ length: size }, () => vals[Math.floor(Math.random() * vals.length)]);
  }
  return Array.from({ length: size }, () => Math.floor(Math.random() * 88) + 10);
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const urlAlgo = params.get('algo') as AlgorithmType | null;
  const urlCompare = params.get('compare') as AlgorithmType | null;

  const initialAlgo: AlgorithmType =
    urlAlgo && ALGORITHM_META[urlAlgo] ? urlAlgo : 'quick';

  const detectCategory = (algo: AlgorithmType): Category => {
    if (ALGO_LIST.sorting.some((a) => a.id === algo)) return 'sorting';
    if (ALGO_LIST.trees.some((a) => a.id === algo)) return 'trees';
    return 'searching';
  };

  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('algoscope_theme') as 'dark' | 'light') || 'dark'
  );
  // Slide-over drawer anchored to the extreme left; starts closed so visualizer is full-size immediately
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const [category, setCategory] = useState<Category>(() => detectCategory(initialAlgo));
  const [algorithm, setAlgorithm] = useState<AlgorithmType>(initialAlgo);
  const [compareEnabled, setCompareEnabled] = useState<boolean>(
    Boolean(urlCompare && ALGORITHM_META[urlCompare])
  );
  const [compareAlgorithm, setCompareAlgorithm] = useState<AlgorithmType>(
    urlCompare && ALGORITHM_META[urlCompare] ? urlCompare : 'merge'
  );

  const defaultArrayLen =
    typeof window !== 'undefined' && window.innerWidth < 640 ? 16 : 28;

  const [arraySize, setArraySize] = useState<number>(defaultArrayLen);
  const [datasetPreset, setDatasetPreset] = useState<DatasetPreset>('random');
  const [customArray, setCustomArray] = useState<number[]>(() =>
    buildDataset(defaultArrayLen, 'random')
  );
  const [rawInput, setRawInput] = useState<string>(() => customArray.join(', '));
  const [targetValue, setTargetValue] = useState<number>(
    () => customArray[Math.floor(defaultArrayLen * 0.65)] ?? 42
  );

  const [gridPreset, setGridPreset] = useState<'medium' | 'large' | 'massive'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'medium' : 'large'
  );
  const [mapPreset, setMapPreset] = useState<MapPreset>('random');
  const [wallDensity, setWallDensity] = useState<number>(0.24);
  const [includeWeights, setIncludeWeights] = useState<boolean>(true);
  const [beamWidth, setBeamWidth] = useState<number>(4);

  const mode = ALGORITHM_META[algorithm].mode;
  const isGridMode = mode === 'grid';
  const isTreeMode = mode === 'tree';

  const compatibleCompareList = ALGO_LIST[category].filter(
    (item) => ALGORITHM_META[item.id].mode === mode && item.id !== algorithm
  );

  useEffect(() => {
    const nextParams = new URLSearchParams();
    nextParams.set('algo', algorithm);
    if (compareEnabled && !isTreeMode) {
      nextParams.set('compare', compareAlgorithm);
    }
    window.history.replaceState({}, '', `${window.location.pathname}?${nextParams.toString()}`);
  }, [algorithm, compareEnabled, compareAlgorithm, isTreeMode]);

  const handleCategorySwitch = (nextCat: Category) => {
    setCategory(nextCat);
    const defaultAlgo = ALGO_LIST[nextCat][0].id;
    setAlgorithm(defaultAlgo);
    setCompareAlgorithm(ALGO_LIST[nextCat][1]?.id ?? defaultAlgo);
    setCompareEnabled(false);

    if (nextCat === 'trees') {
      const bst = [50, 30, 70, 20, 40, 60, 80, 15, 25, 35, 65];
      setArraySize(bst.length);
      setCustomArray(bst);
      setRawInput(bst.join(', '));
      setTargetValue(35);
    } else {
      const size = window.innerWidth < 640 ? 16 : nextCat === 'searching' ? 32 : 28;
      const fresh = buildDataset(size, 'random');
      setArraySize(size);
      setCustomArray(fresh);
      setRawInput(fresh.join(', '));
      setTargetValue(fresh[Math.floor(size * 0.7)]);
    }
  };

  const handleAlgorithmSelect = (nextAlgo: AlgorithmType) => {
    setAlgorithm(nextAlgo);
    const nextMode = ALGORITHM_META[nextAlgo].mode;
    const compat = ALGO_LIST[category].filter(
      (item) => ALGORITHM_META[item.id].mode === nextMode && item.id !== nextAlgo
    );
    if (nextMode === 'tree') {
      setCompareEnabled(false);
    } else if (!compat.some((c) => c.id === compareAlgorithm) && compat.length > 0) {
      setCompareAlgorithm(compat[0].id);
    }
    setDrawerOpen(false);
  };

  const regenerateArray = (size = arraySize, preset = datasetPreset) => {
    const fresh = buildDataset(size, preset);
    setCustomArray(fresh);
    setRawInput(fresh.join(', '));
    setTargetValue(fresh[Math.floor(fresh.length * 0.75)]);
  };

  const applyManualInput = () => {
    const parsed = rawInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n >= 1 && n <= 999)
      .slice(0, isTreeMode ? 25 : 80);
    if (parsed.length >= 3) {
      setCustomArray(parsed);
      setArraySize(parsed.length);
    }
  };

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('algoscope_theme', next);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const dims =
    gridPreset === 'medium'
      ? { rows: 14, cols: 24 }
      : gridPreset === 'large'
      ? { rows: 18, cols: 34 }
      : { rows: 24, cols: 44 };

  const activeConfig: VisualizerConfig = useMemo(
  () => ({
      category,
      algorithm,
      compareAlgorithm: compareEnabled && !isTreeMode ? compareAlgorithm : undefined,
      arraySize: isGridMode ? dims.rows * dims.cols : customArray.length,
      speedMs: isGridMode ? 15 : isTreeMode ? 350 : 90,
      customArray,
      targetValue,
      gridRows: dims.rows,
      gridCols: dims.cols,
      wallDensity,
      includeWeights,
      beamWidth,
      mapPreset,
    }),
    [
      category,
      algorithm,
      compareEnabled,
      isTreeMode,
      compareAlgorithm,
      isGridMode,
      dims.rows,
      dims.cols,
      customArray,
      targetValue,
      wallDensity,
      includeWeights,
      beamWidth,
      mapPreset,
    ]
  );

  const isDark = theme === 'dark';

  const domainTabs: { id: Category; label: string; accent: string }[] = [
    {
      id: 'sorting',
      label: 'Sorting',
      accent: 'bg-violet-600 text-white shadow-xs',
    },
    {
      id: 'searching',
      label: 'Graphs & Search',
      accent: 'bg-sky-600 text-white shadow-xs',
    },
    {
      id: 'trees',
      label: 'BST Trees',
      accent: 'bg-amber-600 text-white shadow-xs',
    },
  ];

  return (
    <div
        data-theme={theme}
        className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDark ? 'studio-canvas-dark text-slate-100' : 'studio-canvas-light text-zinc-900'
      }`}
      
    >
      {/* Unified Edge-to-Edge Top Navbar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
          isDark
            ? 'bg-[#0d111a]/90 border-slate-800/80'
            : 'bg-white/90 border-zinc-200/90'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Extreme-Left Controls Trigger + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'bg-slate-800/90 border-slate-700 text-slate-100 hover:bg-slate-700'
                  : 'bg-zinc-100 border-zinc-300 text-zinc-800 hover:bg-zinc-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-500" />
              <span>Algorithms</span>
            </button>

            <div className="flex items-center gap-2 select-none">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 via-violet-500 to-amber-400 flex items-center justify-center text-white shadow-xs">
                <Layers className="w-4 h-4" />
              </div>
              <span className="font-bold tracking-tight text-base">
                AlgoScope
              </span>
            </div>
          </div>

          {/* Center Domain Switcher */}
          <nav
            className={`order-3 sm:order-2 w-full sm:w-auto grid grid-cols-3 sm:flex items-center p-1 rounded-xl border text-xs font-semibold ${
              isDark
                ? 'bg-slate-950/80 border-slate-800'
                : 'bg-zinc-100 border-zinc-200'
            }`}
          >
            {domainTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleCategorySwitch(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer text-center ${
                  category === tab.id
                    ? tab.accent
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right Utility Actions */}
          <div className="order-2 sm:order-3 flex items-center gap-2 text-xs">
            <button
              onClick={handleCopyShareLink}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-medium transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-zinc-100 border-zinc-300 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="hidden md:inline">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Share</span>
                </>
              )}
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className={`p-2 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-zinc-100 border-zinc-300 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => setShowShortcuts(true)}
              aria-label="Shortcuts"
              className={`hidden sm:flex p-2 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-zinc-100 border-zinc-300 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Extreme-Left Slide-Over Drawer (Never shrinks or shifts the visualizer) */}
      {drawerOpen && (
        <>
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40"
          />

          <aside
            className={`fixed inset-y-0 left-0 z-50 w-80 max-w-[88vw] border-r overflow-y-auto p-5 space-y-5 shadow-2xl animate-drawer-left ${
              isDark
                ? 'bg-[#0d111a] border-slate-800 text-slate-100'
                : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-800/40 pb-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <SlidersHorizontal className="w-4 h-4 text-sky-500" />
                <span>Algorithms & Parameters</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Algorithm Selector List */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Choose Algorithm ({ALGO_LIST[category].length})
              </div>
              <div className="space-y-1">
                {ALGO_LIST[category].map((item) => {
                  const active = algorithm === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleAlgorithmSelect(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-sky-500/15 text-sky-400 border border-sky-500/50 font-semibold'
                          : isDark
                          ? 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-transparent'
                          : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-transparent'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="font-mono text-[10px] opacity-75 ml-2 shrink-0">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side-by-Side Race Toggle */}
            {!isTreeMode && (
              <div className="pt-3 border-t border-slate-800/40 space-y-2.5">
                <button
                  onClick={() => setCompareEnabled((prev) => !prev)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    compareEnabled
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-400'
                      : isDark
                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                      : 'bg-zinc-100 border-zinc-200 text-zinc-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Swords className="w-3.5 h-3.5" /> Side-by-Side Race
                  </span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/20">
                    {compareEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>

                {compareEnabled && (
                  <select
                    value={compareAlgorithm}
                    onChange={(e) => setCompareAlgorithm(e.target.value as AlgorithmType)}
                    className={`w-full rounded-xl border px-3 py-2 text-xs font-medium focus:outline-none ${
                      isDark
                        ? 'bg-slate-900 border-slate-700 text-amber-300'
                        : 'bg-white border-zinc-300 text-zinc-900'
                    }`}
                  >
                    {compatibleCompareList.map((c) => (
                      <option key={c.id} value={c.id}>
                        vs. {c.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Dataset / Grid Parameters */}
            <div className="pt-3 border-t border-slate-800/40 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Dataset & Map Parameters
              </div>

              {isGridMode ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Grid Scale</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'medium', label: '14×24' },
                          { id: 'large', label: '18×34' },
                          { id: 'massive', label: '24×44' },
                        ] as const
                      ).map((g) => (
                        <button
                          key={g.id}
                          onClick={() => setGridPreset(g.id)}
                          className={`py-1.5 rounded-lg text-[11px] font-mono border cursor-pointer ${
                            gridPreset === g.id
                              ? 'border-sky-500 bg-sky-500/15 text-sky-400'
                              : 'border-slate-700/60 text-slate-400'
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Map Topology</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'random', label: 'Scatter' },
                          { id: 'maze', label: 'Maze' },
                          { id: 'bottleneck', label: 'U-Trap' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setMapPreset(m.id)}
                          className={`py-1.5 rounded-lg text-[11px] border cursor-pointer ${
                            mapPreset === m.id
                              ? 'border-sky-500 bg-sky-500/15 text-sky-400'
                              : 'border-slate-700/60 text-slate-400'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {mapPreset === 'random' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Wall Density</span>
                        <span className="font-mono">{Math.round(wallDensity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.38}
                        step={0.02}
                        value={wallDensity}
                        onChange={(e) => setWallDensity(Number(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeWeights}
                      onChange={(e) => setIncludeWeights(e.target.checked)}
                      className="accent-sky-500"
                    />
                    Weighted Terrain (5x Cost)
                  </label>

                  {(algorithm === 'beam' || compareAlgorithm === 'beam') && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Beam Width (W)</span>
                        <span className="font-mono">{beamWidth}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={beamWidth}
                        onChange={(e) => setBeamWidth(Number(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Sample Size</span>
                      <span className="font-mono">{arraySize} items</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={isTreeMode ? 20 : 64}
                      value={arraySize}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setArraySize(next);
                        regenerateArray(next, datasetPreset);
                      }}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'random', label: 'Random' },
                        { id: 'nearly-sorted', label: 'Nearly Sorted' },
                        { id: 'reversed', label: 'Reversed' },
                        { id: 'few-unique', label: 'Few Unique' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setDatasetPreset(p.id);
                          regenerateArray(arraySize, p.id);
                        }}
                        className={`py-1.5 rounded-lg text-[11px] border cursor-pointer ${
                          datasetPreset === p.id
                            ? 'border-sky-500 bg-sky-500/15 text-sky-400'
                            : 'border-slate-700/60 text-slate-400'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Custom Input</span>
                      <button
                        onClick={() => regenerateArray()}
                        className="flex items-center gap-1 text-sky-400 hover:underline cursor-pointer"
                      >
                        <Shuffle className="w-3 h-3" /> New Random
                      </button>
                    </div>
                    <input
                      type="text"
                      value={rawInput}
                      onChange={(e) => setRawInput(e.target.value)}
                      onBlur={applyManualInput}
                      onKeyDown={(e) => e.key === 'Enter' && applyManualInput()}
                      className={`w-full rounded-xl border px-3 py-1.5 text-xs font-mono focus:outline-none ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-slate-200 focus:border-sky-400'
                          : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                      }`}
                    />
                  </div>

                  {(category === 'searching' || algorithm === 'bst-search') && (
                    <div className="space-y-1">
                      <label className="text-xs text-slate-400">Target Key</label>
                      <input
                        type="number"
                        value={targetValue}
                        onChange={(e) => setTargetValue(Number(e.target.value))}
                        className={`w-full rounded-xl border px-3 py-1.5 text-xs font-mono focus:outline-none ${
                          isDark
                            ? 'bg-slate-900 border-slate-700 text-emerald-400 focus:border-emerald-400'
                            : 'bg-zinc-50 border-zinc-300 text-emerald-700'
                        }`}
                      />
                    </div>
                  )}
                </>
              )}

              <button
                onClick={() => setDrawerOpen(false)}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs cursor-pointer shadow-sm"
              >
                Done
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Full-Width Visualizer Stage (Never resizes when drawer opens) */}
      <main
        key={`${algorithm}-${compareEnabled ? compareAlgorithm : 'solo'}`}
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex justify-center animate-stage"
      >
        {mode === 'tree' ? (
          <TreeVisualizerStage
            config={activeConfig}
            onEditParams={() => setDrawerOpen(true)}
          />
        ) : mode === 'grid' ? (
          <GraphVisualizerStage
            config={activeConfig}
            onEditParams={() => setDrawerOpen(true)}
          />
        ) : (
          <VisualizerStage
            config={activeConfig}
            onEditParams={() => setDrawerOpen(true)}
          />
        )}
      </main>

      {/* Shortcuts Modal */}
      {showShortcuts && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl text-slate-100 animate-stage"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-mono text-sm font-bold flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-sky-400" /> Keyboard & Touch Controls
              </h3>
              <button
                onClick={() => setShowShortcuts(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { key: 'Space', desc: 'Play / Pause animation' },
                { key: '← / →', desc: 'Step backward / forward one frame' },
                { key: 'R', desc: 'Reset visualization to frame 1' },
                { key: 'M', desc: 'Mute / Unmute Web Audio synthesizer' },
                { key: 'Drag Green/Red', desc: 'Move Start or Target node on graph' },
                { key: 'Click / Touch', desc: 'Draw or erase walls on graph' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-slate-300">{item.desc}</span>
                  <kbd className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 font-mono text-[11px] text-sky-300">
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}