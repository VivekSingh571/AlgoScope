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
  // Read optional URL params so shared links open directly to that algorithm/race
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
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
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

  const [arraySize, setArraySize] = useState<number>(28);
  const [datasetPreset, setDatasetPreset] = useState<DatasetPreset>('random');
  const [customArray, setCustomArray] = useState<number[]>(() => buildDataset(28, 'random'));
  const [rawInput, setRawInput] = useState<string>(() => customArray.join(', '));
  const [targetValue, setTargetValue] = useState<number>(() => customArray[18] ?? 42);

  const [gridPreset, setGridPreset] = useState<'medium' | 'large' | 'massive'>('large');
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

  // Sync URL query params cleanly without reloading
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
    setCompareEnabled(false);

    if (nextCat === 'trees') {
      const bst = [50, 30, 70, 20, 40, 60, 80, 15, 25, 35, 65];
      setArraySize(bst.length);
      setCustomArray(bst);
      setRawInput(bst.join(', '));
      setTargetValue(35);
    } else {
      const size = nextCat === 'searching' ? 32 : 28;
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

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isDark ? 'bg-dot-dark text-zinc-100' : 'bg-dot-light text-zinc-900'
      }`}
    >
      {/* Compact Precision Header */}
      <header
        className={`h-13 px-4 border-b flex items-center justify-between gap-4 sticky top-0 z-30 backdrop-blur-md ${
          isDark
            ? 'bg-zinc-950/90 border-zinc-800/90'
            : 'bg-white/90 border-zinc-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            title="Toggle Inspector Sidebar"
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              isDark
                ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                : 'border-zinc-200 bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
            }`}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>

          <div className="flex items-center gap-2 font-mono text-sm font-bold tracking-tight">
            <Terminal className="w-4 h-4 text-emerald-500" />
            <span>algoscope</span>
            <span
              className={`text-[10px] font-normal px-1.5 py-0.5 rounded border ${
                isDark
                  ? 'border-zinc-800 bg-zinc-900 text-zinc-400'
                  : 'border-zinc-200 bg-zinc-100 text-zinc-500'
              }`}
            >
              v2.8
            </span>
          </div>

          {/* Domain Segmented Tabs */}
          <nav
            className={`hidden sm:flex items-center p-0.5 rounded-lg border ml-3 text-xs font-medium ${
              isDark
                ? 'bg-zinc-900 border-zinc-800'
                : 'bg-zinc-100 border-zinc-200'
            }`}
          >
            {(
              [
                { id: 'sorting', label: 'Sorting (10)' },
                { id: 'searching', label: 'Search & Graphs (10)' },
                { id: 'trees', label: 'BST Trees (8)' },
              ] as { id: Category; label: string }[]
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleCategorySwitch(tab.id)}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-zinc-800 text-white shadow-xs'
                        : 'bg-white text-zinc-900 shadow-xs'
                      : isDark
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={handleCopyShareLink}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-medium transition-colors cursor-pointer ${
              isDark
                ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
            }`}
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" /> Share Setup
              </>
            )}
          </button>

          <button
            onClick={toggleTheme}
            title="Switch Dark / Light Theme"
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              isDark
                ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowShortcuts(true)}
            title="Keyboard Shortcuts"
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              isDark
                ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
                : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
            }`}
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Studio Body: Left Inspector + Live Stage */}
      <div className="flex-1 flex overflow-hidden">
        {sidebarOpen && (
          <aside
            className={`w-72 shrink-0 border-r overflow-y-auto p-4 space-y-5 ${
              isDark
                ? 'bg-zinc-950/95 border-zinc-800/90'
                : 'bg-white border-zinc-200'
            }`}
          >
            {/* Mobile Category Switcher */}
            <div className="sm:hidden grid grid-cols-3 gap-1">
              {(['sorting', 'searching', 'trees'] as Category[]).map((c) => (
                <button
                  key={c}
                  onClick={() => handleCategorySwitch(c)}
                  className={`py-1.5 rounded text-xs font-semibold capitalize border cursor-pointer ${
                    category === c
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                      : 'border-zinc-800 text-zinc-400'
                  }`}
                >
                  {c}
                </button>
              ))}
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
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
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
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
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
                    onChange={(e) =>
                      setCompareAlgorithm(e.target.value as AlgorithmType)
                    }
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
            </div>
          </aside>
        )}

        {/* Active Stage Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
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
            className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl text-zinc-100"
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