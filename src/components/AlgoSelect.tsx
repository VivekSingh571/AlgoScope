import { useState, useEffect } from 'react';
import { Play, ArrowLeft, AlertCircle, Swords, Sparkles } from 'lucide-react';
import type {
  Category,
  AlgorithmType,
  VisualizerConfig,
  DatasetPreset,
  MapPreset,
} from '../types/visualizer';
import { ALGORITHM_META } from '../data/algorithmMeta';

interface AlgoSelectProps {
  category: Category;
  initialConfig?: VisualizerConfig | null;
  onStart: (config: VisualizerConfig) => void;
  onBack: () => void;
}

const ALGO_OPTIONS: Record<
  Category,
  { id: AlgorithmType; name: string; complexity: string; desc: string }[]
> = {
  sorting: [
    { id: 'bubble', name: 'Bubble Sort', complexity: 'O(n²)', desc: 'Swaps adjacent out-of-order elements repeatedly.' },
    { id: 'selection', name: 'Selection Sort', complexity: 'O(n²)', desc: 'Selects the minimum element and places it in order.' },
    { id: 'insertion', name: 'Insertion Sort', complexity: 'O(n²)', desc: 'Inserts each element into its proper position on the left.' },
    { id: 'shell', name: 'Shell Sort', complexity: 'O(n log² n)', desc: 'Gap-based generalization of Insertion Sort.' },
    { id: 'merge', name: 'Merge Sort', complexity: 'O(n log n)', desc: 'Divide-and-conquer recursive merge of sorted halves.' },
    { id: 'quick', name: 'Quick Sort', complexity: 'O(n log n)', desc: 'Partitions elements around a pivot recursively.' },
    { id: 'heap', name: 'Heap Sort', complexity: 'O(n log n)', desc: 'Builds a Max-Heap and extracts the root repeatedly.' },
    { id: 'counting', name: 'Counting Sort', complexity: 'O(n + k)', desc: 'Counts element frequencies without comparisons.' },
    { id: 'radix', name: 'Radix Sort', complexity: 'O(nk)', desc: 'Non-comparison sort distributing numbers digit-by-digit.' },
    { id: 'bucket', name: 'Bucket Sort', complexity: 'O(n + k)', desc: 'Scatters values into range buckets, sorts, and gathers.' },
  ],
  searching: [
    { id: 'linear', name: 'Linear Search', complexity: 'O(n)', desc: 'Sequential scan across a 1D array.' },
    { id: 'binary', name: 'Binary Search', complexity: 'O(log n)', desc: 'Halves a sorted 1D search space each step.' },
    { id: 'jump', name: 'Jump Search', complexity: 'O(√n)', desc: 'Jumps forward by √n blocks before scanning linearly.' },
    { id: 'interpolation', name: 'Interpolation Search', complexity: 'O(log log n)', desc: 'Probes estimated position based on value distribution.' },
    { id: 'bfs', name: 'Breadth-First Search', complexity: 'O(V + E)', desc: 'Level-by-level graph traversal guaranteeing fewest hops.' },
    { id: 'dfs', name: 'Depth-First Search', complexity: 'O(V + E)', desc: 'Explores as deep as possible along each branch first.' },
    { id: 'dijkstra', name: "Dijkstra's Algorithm", complexity: 'O(E log V)', desc: 'Finds lowest-cost path across weighted graph nodes.' },
    { id: 'astar', name: 'A* Search', complexity: 'O(E)', desc: 'Heuristic-guided shortest path search (g + h).' },
    { id: 'beam', name: 'Beam Search', complexity: 'O(b · d)', desc: 'Heuristic search keeping only top W candidates per level.' },
    { id: 'bidirectional', name: 'Bidirectional BFS', complexity: 'O(b^(d/2))', desc: 'Searches simultaneously from Start and Target until meeting.' },
  ],
  trees: [
  { id: 'inorder', name: 'Inorder Traversal', complexity: 'O(n)', desc: 'Left → Root → Right. Visits BST nodes in sorted ascending order.' },
  { id: 'preorder', name: 'Preorder Traversal', complexity: 'O(n)', desc: 'Root → Left → Right. Useful for cloning or serializing a tree.' },
  { id: 'postorder', name: 'Postorder Traversal', complexity: 'O(n)', desc: 'Left → Right → Root. Processes children before parent.' },
  { id: 'levelorder', name: 'Level-Order (BFS)', complexity: 'O(n)', desc: 'Visits nodes depth-by-depth using a FIFO queue.' },
  { id: 'zigzag', name: 'Zigzag Spiral', complexity: 'O(n)', desc: 'Alternates Left→Right and Right→Left at each tree depth.' },
  { id: 'boundary', name: 'Boundary Traversal', complexity: 'O(n)', desc: 'Walks Left Boundary, Bottom Leaves, and Right Boundary.' },
  { id: 'morris', name: 'Morris Inorder', complexity: 'O(n)', desc: 'O(1) space traversal using temporary leaf-to-successor threads.' },
  { id: 'bst-search', name: 'BST Search', complexity: 'O(log n)', desc: 'Prunes half the tree at each step to locate a target key.' },
  ],
};

function generatePresetArray(size: number, preset: DatasetPreset): number[] {
  if (preset === 'nearly-sorted') {
    const arr = Array.from({ length: size }, (_, i) =>
      Math.round(10 + (i / Math.max(1, size - 1)) * 85)
    );
    const swaps = Math.max(1, Math.floor(size * 0.12));
    for (let s = 0; s < swaps; s++) {
      const idx = Math.floor(Math.random() * (size - 1));
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
    }
    return arr;
  }
  if (preset === 'reversed') {
    return Array.from({ length: size }, (_, i) =>
      Math.round(95 - (i / Math.max(1, size - 1)) * 85)
    );
  }
  if (preset === 'few-unique') {
    const levels = [18, 36, 54, 72, 90];
    return Array.from(
      { length: size },
      () => levels[Math.floor(Math.random() * levels.length)]
    );
  }
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

export default function AlgoSelect({
  category,
  initialConfig,
  onStart,
  onBack,
}: AlgoSelectProps) {
  const options = ALGO_OPTIONS[category];

  const [algorithm, setAlgorithm] = useState<AlgorithmType>(
    initialConfig?.category === category ? initialConfig.algorithm : options[0].id
  );
  const [compareEnabled, setCompareEnabled] = useState<boolean>(
    Boolean(initialConfig?.category === category && initialConfig.compareAlgorithm)
  );
  const [compareAlgorithm, setCompareAlgorithm] = useState<AlgorithmType>(
    initialConfig?.compareAlgorithm ?? (options[1]?.id || options[0].id)
  );

  const mode = ALGORITHM_META[algorithm].mode;
  const isGridMode = mode === 'grid';
  const isTreeMode = mode === 'tree';

  const compatibleCompareOptions = options.filter(
    (opt) =>
      ALGORITHM_META[opt.id].mode === mode &&
      opt.id !== algorithm
  );

  useEffect(() => {
    if (isTreeMode) {
      setCompareEnabled(false);
    } else if (!compatibleCompareOptions.some((o) => o.id === compareAlgorithm)) {
      if (compatibleCompareOptions.length > 0) {
        setCompareAlgorithm(compatibleCompareOptions[0].id);
      }
    }
  }, [algorithm, isTreeMode]);

  const savedSpeed = Number(localStorage.getItem('algoscope_speed')) || 120;

  const [arraySize, setArraySize] = useState<number>(initialConfig?.arraySize ?? 24);
  const [speedMs, setSpeedMs] = useState<number>(initialConfig?.speedMs ?? savedSpeed);
  const [activePreset, setActivePreset] = useState<DatasetPreset>('random');
  const [arrayInput, setArrayInput] = useState<string>('');
  const [targetValue, setTargetValue] = useState<number>(initialConfig?.targetValue ?? 42);

  const [gridPreset, setGridPreset] = useState<'medium' | 'large' | 'massive'>('large');
  const [mapPreset, setMapPreset] = useState<MapPreset>(initialConfig?.mapPreset ?? 'random');
  const [wallDensity, setWallDensity] = useState<number>(initialConfig?.wallDensity ?? 0.24);
  const [includeWeights, setIncludeWeights] = useState<boolean>(
    initialConfig?.includeWeights ?? true
  );
  const [beamWidth, setBeamWidth] = useState<number>(initialConfig?.beamWidth ?? 4);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialConfig &&
      initialConfig.category === category &&
      initialConfig.customArray.length > 0
    ) {
      setAlgorithm(initialConfig.algorithm);
      setArraySize(initialConfig.arraySize);
      setSpeedMs(initialConfig.speedMs);
      setArrayInput(initialConfig.customArray.join(', '));
      if (initialConfig.targetValue !== undefined) {
        setTargetValue(initialConfig.targetValue);
      }
    } else if (category === 'trees') {
      setAlgorithm(options[0].id);
      const balancedBST = [50, 30, 70, 20, 40, 60, 80, 15, 25, 35, 65];
      setArraySize(balancedBST.length);
      setArrayInput(balancedBST.join(', '));
    } else {
      setAlgorithm(options[0].id);
      const defaultSize = category === 'searching' ? 36 : 24;
      setArraySize(defaultSize);
      const fresh = generatePresetArray(defaultSize, 'random');
      setArrayInput(fresh.join(', '));
      setTargetValue(fresh[Math.floor(fresh.length * 0.75)]);
    }
  }, [category]);

  const applyDatasetPreset = (preset: DatasetPreset, size = arraySize) => {
    setActivePreset(preset);
    const fresh = generatePresetArray(size, preset);
    setArrayInput(fresh.join(', '));
    setTargetValue(fresh[Math.floor(fresh.length * 0.75)]);
    setError(null);
  };

  const handleSizeChange = (newSize: number) => {
    setArraySize(newSize);
    applyDatasetPreset(activePreset, newSize);
  };

  const handleSpeedSelect = (ms: number) => {
    setSpeedMs(ms);
    localStorage.setItem('algoscope_speed', String(ms));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isGridMode) {
      const dims =
        gridPreset === 'medium'
          ? { rows: 14, cols: 24 }
          : gridPreset === 'large'
          ? { rows: 18, cols: 34 }
          : { rows: 24, cols: 44 };

      onStart({
        category,
        algorithm,
        compareAlgorithm: compareEnabled ? compareAlgorithm : undefined,
        arraySize: dims.rows * dims.cols,
        speedMs: 15,
        customArray: [],
        gridRows: dims.rows,
        gridCols: dims.cols,
        wallDensity,
        includeWeights,
        beamWidth,
        mapPreset,
      });
      return;
    }

    const parsed = arrayInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '')
      .map(Number);

    const maxAllowed = isTreeMode ? 25 : 80;
    if (parsed.length < 3 || parsed.length > maxAllowed) {
      setError(`Please enter between 3 and ${maxAllowed} numbers.`);
      return;
    }
    if (parsed.some((n) => Number.isNaN(n) || n < 1 || n > 999)) {
      setError('All values must be valid numbers between 1 and 999.');
      return;
    }

    setError(null);
    onStart({
      category,
      algorithm,
      compareAlgorithm: !isTreeMode && compareEnabled ? compareAlgorithm : undefined,
      arraySize: parsed.length,
      speedMs,
      customArray: parsed,
      targetValue:
        category === 'searching' || algorithm === 'bst-search'
          ? targetValue
          : undefined,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-5xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl animate-fade-in"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Step 2 of 2 • {category}
          </span>
          <h2 className="text-2xl font-bold text-white mt-1">
            Select Algorithm & Parameters
          </h2>
        </div>

        <div className="flex items-center gap-4">
          {!isTreeMode && (
            <button
              type="button"
              onClick={() => setCompareEnabled((prev) => !prev)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                compareEnabled
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Swords className="w-4 h-4" />
              {compareEnabled ? 'Compare Mode: ON' : 'Compare 2 Algorithms'}
            </button>
          )}

          <button
            type="button"
            onClick={onBack}
            className="flex items-center text-sm text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </button>
        </div>
      </div>

      {/* Primary Algorithm Grid */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-300">
          {compareEnabled ? '1. Primary Algorithm (Left)' : 'Choose Algorithm'}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {options.map((item) => {
            const active = algorithm === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAlgorithm(item.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600/15 border-indigo-500 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{item.name}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                    {item.complexity}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Challenger Selector */}
      {compareEnabled && !isTreeMode && (
        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          <label className="block text-sm font-medium text-amber-300">
            2. Challenger Algorithm (Runs on identical dataset/map)
          </label>
          <div className="flex flex-wrap gap-2">
            {compatibleCompareOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCompareAlgorithm(item.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  compareAlgorithm === item.id
                    ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {item.name} <span className="opacity-70 font-mono">({item.complexity})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2D Graph vs 1D Array / Tree Parameters */}
      {isGridMode ? (
        <div className="space-y-5 pt-2 border-t border-slate-800/80">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                Graph Dataset Scale
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'medium', label: '336 Nodes', sub: '14 × 24 (f/g/h)' },
                  { id: 'large', label: '612 Nodes', sub: '18 × 34' },
                  { id: 'massive', label: '1,056 Nodes', sub: '24 × 44' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setGridPreset(preset.id as 'medium' | 'large' | 'massive')}
                    className={`p-2.5 rounded-xl border text-center cursor-pointer ${
                      gridPreset === preset.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-bold">{preset.label}</div>
                    <div className="text-[10px] font-mono opacity-75">{preset.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                Map Topology Preset
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'random', label: 'Random Scatter' },
                  { id: 'maze', label: 'Recursive Maze' },
                  { id: 'bottleneck', label: 'U-Trap Wall' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMapPreset(m.id as MapPreset)}
                    className={`p-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      mapPreset === m.id
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {mapPreset === 'random' && (
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-slate-300">
                  Wall Density: <span className="font-mono text-indigo-400">{Math.round(wallDensity * 100)}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={0.38}
                  step={0.02}
                  value={wallDensity}
                  onChange={(e) => setWallDensity(Number(e.target.value))}
                  className="w-36 accent-indigo-500 cursor-pointer"
                />
              </div>
            )}

            <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeWeights}
                onChange={(e) => setIncludeWeights(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
              />
              Include Weighted Terrain (5x Cost)
            </label>

            {(algorithm === 'beam' || compareAlgorithm === 'beam') && (
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-slate-300">
                  Beam Width (W): <span className="font-mono text-indigo-400">{beamWidth}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={beamWidth}
                  onChange={(e) => setBeamWidth(Number(e.target.value))}
                  className="w-32 accent-indigo-500 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="font-medium text-slate-300">
                  {isTreeMode ? 'Initial Node Count' : 'Dataset Size'}
                </label>
                <span className="font-mono text-indigo-400">{arraySize} items</span>
              </div>
              <input
                type="range"
                min={5}
                max={isTreeMode ? 20 : 75}
                value={arraySize}
                onChange={(e) => handleSizeChange(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                Initial Playback Speed
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: '0.5x', ms: 400 },
                  { label: '1x', ms: 120 },
                  { label: '2x', ms: 50 },
                  { label: '5x', ms: 15 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSpeedSelect(preset.ms)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      speedMs === preset.ms
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dataset Presets & Custom Input */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                {isTreeMode ? 'BST Insertion Order (Comma-Separated)' : 'Dataset Distribution Presets'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'random', label: 'Random' },
                    { id: 'nearly-sorted', label: 'Nearly Sorted' },
                    { id: 'reversed', label: 'Skewed (Reversed)' },
                    { id: 'few-unique', label: 'Few Unique' },
                  ] as { id: DatasetPreset; label: string }[]
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyDatasetPreset(p.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                      activePreset === p.id
                        ? 'bg-indigo-600/25 border-indigo-500 text-indigo-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={arrayInput}
              onChange={(e) => setArrayInput(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {(category === 'searching' || algorithm === 'bst-search') && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                {algorithm === 'bst-search' ? 'BST Target Key to Search' : 'Search Target Value'}
              </label>
              <input
                type="number"
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                className="w-full sm:w-48 rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </>
      )}

      {error && (
        <div className="flex items-center gap-2 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors cursor-pointer shadow-lg shadow-indigo-600/20"
        >
          <Play className="w-4 h-4 fill-current" />
          {compareEnabled && !isTreeMode ? 'Launch Side-by-Side Race' : 'Launch Visualizer'}
        </button>
      </div>
    </form>
  );
}