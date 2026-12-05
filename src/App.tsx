import { useState, useEffect } from 'react';
import {
  Keyboard,
  X,
  Sun,
  Moon,
  Link2,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Swords,
  Shuffle,
  Terminal,
  SlidersHorizontal,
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
  // Open sidebar by default on desktop (>= 1024px), collapsed drawer on mobile/tablet
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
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

  // Use slightly more compact default array size on mobile screens
  const defaultArrayLen =
    typeof window !== 'undefined' && window.innerWidth < 640 ? 18 : 28;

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

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleCategorySwitch = (nextCat: Category) => {
    setCategory(nextCat);
    const defaultAlgo = ALGO_LIST[nextCat][0].id;
    setAlgorithm(defaultAlgo);
    setCompareEnabled(false);

    if (nextCat === 'trees') {
      const bst = [50, 30, 70, 20, 40, 60, 80, 15, 25, 35, 65];
      setArraySize(bst.length);
      setCustomArray(bst);
      setRawInput(bst.join(', '));
      setTargetValue(35);
    } else {
      const size = window.innerWidth < 640 ? 18 : nextCat === 'searching' ? 32 : 28;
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
    closeSidebarOnMobile();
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

  const activeConfig: VisualizerConfig = {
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
  };

  const isDark = theme === 'dark';

  const domainTabs: { id: Category; label: string; shortLabel: string; activeClass: string }[] = [
    {
      id: 'sorting',
      label: 'Sorting (10)',
      shortLabel: 'Sorting',
      activeClass: 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm',
    },
    {
      id: 'searching',
      label: 'Search & Graphs (10)',
      shortLabel: 'Search & Graphs',
      activeClass: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm',
    },
    {
      id: 'trees',
      label: 'BST Trees (8)',
      shortLabel: 'BST Trees',
      activeClass: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm',
    },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDark ? 'bg-dot-dark text-zinc-100' : 'bg-dot-light text-zinc-900'
      }`}
    >
      {/* Responsive Header */}
      <header
        className={`px-3 sm:px-5 py-2.5 border-b sticky top-0 z-30 backdrop-blur-md transition-colors ${
          isDark
            ? 'bg-zinc-950/90 border-zinc-800/90'
            : 'bg-white/90 border-zinc-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle Controls"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200'
                  : 'border-zinc-200 bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
              }`}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
              <span className="lg:hidden">Controls</span>
            </button>

            <div className="flex items-center gap-2 font-mono text-sm font-bold tracking-tight">
              <span className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 via-cyan-500 to-emerald-400 flex items-center justify-center text-zinc-950 shadow-sm shrink-0">
                <Terminal className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
              <span>algoscope</span>
            </div>

            {/* Desktop Domain Tabs */}
            <nav
              className={`hidden md:flex items-center p-0.5 rounded-lg border ml-3 text-xs font-medium ${
                isDark
                  ? 'bg-zinc-900 border-zinc-800'
                  : 'bg-zinc-100 border-zinc-200'
              }`}
            >
              {domainTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleCategorySwitch(tab.id)}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    category === tab.id
                      ? tab.activeClass
                      : isDark
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Utility Buttons */}
          <div className="flex items-center gap-1.5 text-xs">
            <button
              onClick={handleCopyShareLink}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-medium transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                  : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className={`p-1.5 rounded-md border transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                  : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setShowShortcuts(true)}
              aria-label="Keyboard Shortcuts"
              className={`hidden sm:flex p-1.5 rounded-md border transition-all active:scale-95 cursor-pointer ${
                isDark
                  ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                  : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
              }`}
            >
              <Keyboard className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Domain Tabs Row */}
        <nav
          className={`md:hidden grid grid-cols-3 gap-1 p-1 rounded-lg border mt-2.5 text-xs font-medium ${
            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-100 border-zinc-200'
          }`}
        >
          {domainTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleCategorySwitch(tab.id)}
              className={`py-1.5 rounded-md transition-all text-center cursor-pointer ${
                category === tab.id
                  ? tab.activeClass
                  : isDark
                  ? 'text-zinc-400'
                  : 'text-zinc-600'
              }`}
            >
              {tab.shortLabel}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Studio Area */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Mobile Backdrop Overlay when Drawer is Open */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
          />
        )}

        {/* Responsive Inspector Sidebar (Slide-over on mobile, docked on desktop) */}
        {sidebarOpen && (
          <aside
            className={`fixed lg:static inset-y-0 left-0 z-40 w-72 max-w-[85vw] shrink-0 border-r overflow-y-auto p-4 space-y-5 animate-drawer shadow-2xl lg:shadow-none ${
              isDark
                ? 'bg-zinc-950 border-zinc-800'
                : 'bg-white border-zinc-200'
            }`}
          >
            {/* Mobile Drawer Header */}
            <div className="flex lg:hidden items-center justify-between border-b border-zinc-800 pb-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" /> Configure
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-md text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Algorithm List */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Algorithm
              </div>
              <div className="space-y-1">
                {ALGO_LIST[category].map((item) => {
                  const active = algorithm === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleAlgorithmSelect(item.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40'
                          : isDark
                          ? 'text-zinc-300 hover:bg-zinc-900 border border-transparent'
                          : 'text-zinc-700 hover:bg-zinc-100 border border-transparent'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="font-mono text-[10px] opacity-70 ml-2 shrink-0">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side-by-Side Race Toggle */}
            {!isTreeMode && (
              <div className="pt-3 border-t border-zinc-800/80 space-y-2.5">
                <button
                  onClick={() => setCompareEnabled((prev) => !prev)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs font-semibold transition-all cursor-pointer ${
                    compareEnabled
                      ? 'bg-amber-500/15 border-amber-500/50 text-amber-400'
                      : isDark
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      : 'bg-zinc-100 border-zinc-200 text-zinc-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Swords className="w-3.5 h-3.5" /> Side-by-Side Race
                  </span>
                  <span className="font-mono text-[10px]">
                    {compareEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>

                {compareEnabled && (
                  <select
                    value={compareAlgorithm}
                    onChange={(e) => {
                      setCompareAlgorithm(e.target.value as AlgorithmType);
                      closeSidebarOnMobile();
                    }}
                    className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-medium focus:outline-none ${
                      isDark
                        ? 'bg-zinc-900 border-zinc-700 text-amber-300'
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

            {/* Parameters Section */}
            <div className="pt-3 border-t border-zinc-800/80 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Parameters
              </div>

              {isGridMode ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400">Grid Scale</label>
                    <div className="grid grid-cols-3 gap-1">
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
                          className={`py-1.5 rounded text-[11px] font-mono border cursor-pointer ${
                            gridPreset === g.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                              : 'border-zinc-800 text-zinc-400'
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-zinc-400">Topology</label>
                    <div className="grid grid-cols-3 gap-1">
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
                          className={`py-1.5 rounded text-[11px] border cursor-pointer ${
                            mapPreset === m.id
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                              : 'border-zinc-800 text-zinc-400'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {mapPreset === 'random' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-zinc-400">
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
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeWeights}
                      onChange={(e) => setIncludeWeights(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Weighted Terrain (5x)
                  </label>

                  {(algorithm === 'beam' || compareAlgorithm === 'beam') && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>Beam Width (W)</span>
                        <span className="font-mono">{beamWidth}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={beamWidth}
                        onChange={(e) => setBeamWidth(Number(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Items</span>
                      <span className="font-mono">{arraySize}</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={isTreeMode ? 20 : 70}
                      value={arraySize}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setArraySize(next);
                        regenerateArray(next, datasetPreset);
                      }}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1">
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
                        className={`py-1.5 rounded text-[11px] border cursor-pointer ${
                          datasetPreset === p.id
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                            : 'border-zinc-800 text-zinc-400'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>Values</span>
                      <button
                        onClick={() => regenerateArray()}
                        className="flex items-center gap-1 text-emerald-400 hover:underline cursor-pointer"
                      >
                        <Shuffle className="w-3 h-3" /> Shuffle
                      </button>
                    </div>
                    <input
                      type="text"
                      value={rawInput}
                      onChange={(e) => setRawInput(e.target.value)}
                      onBlur={applyManualInput}
                      onKeyDown={(e) => e.key === 'Enter' && applyManualInput()}
                      className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-mono focus:outline-none ${
                        isDark
                          ? 'bg-zinc-900 border-zinc-800 text-zinc-200 focus:border-emerald-500'
                          : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                      }`}
                    />
                  </div>

                  {(category === 'searching' || algorithm === 'bst-search') && (
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Target Key</label>
                      <input
                        type="number"
                        value={targetValue}
                        onChange={(e) => setTargetValue(Number(e.target.value))}
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-mono focus:outline-none ${
                          isDark
                            ? 'bg-zinc-900 border-zinc-800 text-emerald-400 focus:border-emerald-500'
                            : 'bg-zinc-50 border-zinc-300 text-emerald-700'
                        }`}
                      />
                    </div>
                  )}
                </>
              )}

              {/* Mobile Apply / View Button */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden w-full py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
              >
                View Visualization
              </button>
            </div>
          </aside>
        )}

        {/* Active Stage Viewport */}
        <main
          key={`${algorithm}-${compareEnabled ? compareAlgorithm : 'solo'}`}
          className={`flex-1 min-w-0 overflow-y-auto p-3 sm:p-6 flex justify-center animate-panel ${
            category === 'sorting'
              ? 'glow-sorting'
              : category === 'searching'
              ? 'glow-searching'
              : 'glow-trees'
          }`}
        >
          {mode === 'tree' ? (
            <TreeVisualizerStage
              config={activeConfig}
              onEditParams={() => setSidebarOpen(true)}
            />
          ) : mode === 'grid' ? (
            <GraphVisualizerStage
              config={activeConfig}
              onEditParams={() => setSidebarOpen(true)}
            />
          ) : (
            <VisualizerStage
              config={activeConfig}
              onEditParams={() => setSidebarOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Shortcuts Modal */}
      {showShortcuts && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl text-zinc-100 animate-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="font-mono text-sm font-bold flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-emerald-400" /> Keyboard & Mouse Controls
              </h3>
              <button
                onClick={() => setShowShortcuts(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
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
                { key: 'Click / Drag', desc: 'Draw or erase walls on graph' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-zinc-300">{item.desc}</span>
                  <kbd className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 font-mono text-[11px] text-emerald-400">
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