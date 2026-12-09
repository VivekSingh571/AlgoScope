import { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  SlidersHorizontal,
  Code2,
  Shuffle,
  Eraser,
  Trophy,
  Volume2,
  VolumeX,
  Grid,
  Hash,
} from 'lucide-react';
import type {
  AlgorithmType,
  GridNode,
  GridStep,
  VisualizerConfig,
} from '../types/visualizer';
import { ALGORITHM_META } from '../data/algorithmMeta';
import { soundEngine } from '../utils/soundEngine';
import {
  generateGraphGrid,
  generateBFSSteps,
  generateDFSSteps,
  generateDijkstraSteps,
  generateAStarSteps,
  generateBeamSearchSteps,
  generateBidirectionalBFSSteps,
} from '../algorithms/graphSearch';

interface GraphVisualizerStageProps {
  config: VisualizerConfig;
  onEditParams: () => void;
}

function buildGridSteps(
  algo: AlgorithmType,
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number },
  beamWidth?: number
): GridStep[] {
  switch (algo) {
    case 'bfs':
      return generateBFSSteps(grid, start, target);
    case 'dfs':
      return generateDFSSteps(grid, start, target);
    case 'dijkstra':
      return generateDijkstraSteps(grid, start, target);
    case 'astar':
      return generateAStarSteps(grid, start, target);
    case 'beam':
      return generateBeamSearchSteps(grid, start, target, beamWidth ?? 4);
    case 'bidirectional':
      return generateBidirectionalBFSSteps(grid, start, target);
    default:
      return [];
  }
}

export default function GraphVisualizerStage({
  config,
  onEditParams,
}: GraphVisualizerStageProps) {
  const primaryMeta = ALGORITHM_META[config.algorithm];
  const compareMeta = config.compareAlgorithm
    ? ALGORITHM_META[config.compareAlgorithm]
    : null;

  const rows = config.gridRows ?? 18;
  const cols = config.gridCols ?? 34;

  const [graphState, setGraphState] = useState(() =>
    generateGraphGrid(
      rows,
      cols,
      config.wallDensity ?? 0.24,
      config.includeWeights ?? true,
      config.mapPreset ?? 'random'
    )
  );
  const [dragMode, setDragMode] = useState<'none' | 'wall' | 'start' | 'target'>(
    'none'
  );
  const [showMetrics, setShowMetrics] = useState<boolean>(cols <= 24);
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.isMuted());

  useEffect(() => {
    setGraphState(
      generateGraphGrid(
        config.gridRows ?? 18,
        config.gridCols ?? 34,
        config.wallDensity ?? 0.24,
        config.includeWeights ?? true,
        config.mapPreset ?? 'random'
      )
    );
    setShowMetrics((config.gridCols ?? 34) <= 24);
  }, [config]);

  const primarySteps = useMemo(
    () =>
      buildGridSteps(
        config.algorithm,
        graphState.grid,
        graphState.start,
        graphState.target,
        config.beamWidth
      ),
    [graphState, config.algorithm, config.beamWidth]
  );

  const compareSteps = useMemo(
    () =>
      config.compareAlgorithm
        ? buildGridSteps(
            config.compareAlgorithm,
            graphState.grid,
            graphState.start,
            graphState.target,
            config.beamWidth
          )
        : [],
    [graphState, config.compareAlgorithm, config.beamWidth]
  );

  const maxSteps = Math.max(primarySteps.length, compareSteps.length);

  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(Math.min(config.speedMs, 35));

  useEffect(() => {
    setCurrentStepIdx(0);
    setSpeedMs(Math.min(config.speedMs, 35));
    setIsPlaying(false);
  }, [primarySteps, compareSteps, config.speedMs]);

  // Sonification for graph exploration
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIdx === maxSteps - 1) {
      soundEngine.playSuccessSweep();
      return;
    }
    const step = primarySteps[Math.min(currentStepIdx, primarySteps.length - 1)];
    if (step?.current) {
      const [r, c] = step.current.split(',').map(Number);
      const dist =
        Math.abs(r - graphState.target.row) +
        Math.abs(c - graphState.target.col);
      soundEngine.playTone(rows + cols - dist, 1, rows + cols, 'sine', 0.03);
    }
  }, [
    currentStepIdx,
    isPlaying,
    primarySteps,
    maxSteps,
    graphState.target,
    rows,
    cols,
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIdx >= maxSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStepIdx((prev) => Math.min(prev + 1, maxSteps - 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIdx, maxSteps, speedMs]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  const togglePlayPause = () => {
    if (currentStepIdx >= maxSteps - 1) {
      setCurrentStepIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (currentStepIdx >= maxSteps - 1) {
          setCurrentStepIdx(0);
          setIsPlaying(true);
        } else {
          setIsPlaying((prev) => !prev);
        }
      } else if (e.code === 'ArrowRight') {
        setIsPlaying(false);
        setCurrentStepIdx((prev) => Math.min(maxSteps - 1, prev + 1));
      } else if (e.code === 'ArrowLeft') {
        setIsPlaying(false);
        setCurrentStepIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key.toLowerCase() === 'r') {
        setIsPlaying(false);
        setCurrentStepIdx(0);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [maxSteps, isMuted, currentStepIdx]);

  const primaryStep =
    primarySteps[Math.min(currentStepIdx, primarySteps.length - 1)];
  const compareStep =
    compareSteps.length > 0
      ? compareSteps[Math.min(currentStepIdx, compareSteps.length - 1)]
      : null;

  const handleCellMouseDown = (r: number, c: number) => {
    const cell = graphState.grid[r][c];
    if (cell.type === 'start') {
      setDragMode('start');
      return;
    }
    if (cell.type === 'target') {
      setDragMode('target');
      return;
    }
    setDragMode('wall');
    toggleWall(r, c);
  };

  const handleCellMouseEnter = (r: number, c: number) => {
    if (dragMode === 'none') return;
    if (dragMode === 'wall') {
      toggleWall(r, c);
      return;
    }
    if (dragMode === 'start') {
      if (r === graphState.target.row && c === graphState.target.col) return;
      setGraphState((prev) => {
        const newGrid = prev.grid.map((row) =>
          row.map((node) =>
            node.type === 'start'
              ? { ...node, type: 'empty' as const, weight: 1 }
              : { ...node }
          )
        );
        newGrid[r][c] = { row: r, col: c, type: 'start', weight: 1 };
        return { ...prev, grid: newGrid, start: { row: r, col: c } };
      });
    }
    if (dragMode === 'target') {
      if (r === graphState.start.row && c === graphState.start.col) return;
      setGraphState((prev) => {
        const newGrid = prev.grid.map((row) =>
          row.map((node) =>
            node.type === 'target'
              ? { ...node, type: 'empty' as const, weight: 1 }
              : { ...node }
          )
        );
        newGrid[r][c] = { row: r, col: c, type: 'target', weight: 1 };
        return { ...prev, grid: newGrid, target: { row: r, col: c } };
      });
    }
  };

  const toggleWall = (r: number, c: number) => {
    setGraphState((prev) => {
      const cell = prev.grid[r][c];
      if (cell.type === 'start' || cell.type === 'target') return prev;
      const newGrid = prev.grid.map((row) =>
        row.map((node) => ({ ...node }))
      );
      if (cell.type === 'wall') {
        newGrid[r][c].type = 'empty';
        newGrid[r][c].weight = 1;
      } else {
        newGrid[r][c].type = 'wall';
        newGrid[r][c].weight = Infinity;
      }
      return { ...prev, grid: newGrid };
    });
  };

  const clearWalls = () => {
    setGraphState((prev) => ({
      ...prev,
      grid: prev.grid.map((row) =>
        row.map((node) =>
          node.type === 'wall' ? { ...node, type: 'empty', weight: 1 } : node
        )
      ),
    }));
  };

  const raceFinished = Boolean(compareMeta && currentStepIdx >= maxSteps - 1);
  const isAtEnd = currentStepIdx >= maxSteps - 1;
  const finalPrimary = primarySteps[primarySteps.length - 1];
  const finalCompare = compareSteps[compareSteps.length - 1];

  const renderGridBoard = (
    step: GridStep,
    title: string,
    totalStepsCount: number
  ) => {
    const visitedSet = new Set(step.visited);
    const frontierSet = new Set(step.frontier);
    const pathSet = new Set(step.path);
    const isFinished = currentStepIdx >= totalStepsCount - 1;

    const getCellStyle = (node: GridNode) => {
      const k = `${node.row},${node.col}`;
      if (node.type === 'start')
        return 'bg-emerald-500 border-emerald-300 z-10 cursor-grab';
      if (node.type === 'target')
        return 'bg-rose-500 border-rose-300 z-10 cursor-grab';
      if (node.type === 'wall') return 'bg-slate-700 border-slate-600';
      if (pathSet.has(k))
        return 'bg-amber-400 border-amber-200 z-10 animate-cell-pop';
      if (step.current === k) return 'bg-white border-indigo-300 z-10';
      if (frontierSet.has(k))
        return 'bg-cyan-400/80 border-cyan-300/60 animate-cell-pop';
      if (visitedSet.has(k)) {
        return node.weight > 1
          ? 'bg-indigo-700/80 border-indigo-500/40'
          : 'bg-indigo-500/65 border-indigo-400/30';
      }
      if (node.weight > 1) return 'bg-amber-950/60 border-amber-800/40';
      return 'bg-zinc-950 border-zinc-800/70 hover:bg-slate-800';
    };

    return (
      <div className="bg-slate-900 border border-zinc-800 rounded-lg p-4 sm:p-5 flex flex-col justify-between space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white">{title}</h3>
              {isFinished && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <Trophy className="w-3 h-3" /> Done
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Step {Math.min(currentStepIdx + 1, totalStepsCount)} /{' '}
              {totalStepsCount}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-indigo-400">
              Explored: {step.nodesExplored}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-amber-400">
              Cost: {step.pathCost || '—'}
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-xl border border-zinc-800 bg-slate-800/50 p-1">
          <div
            className="grid gap-[1px] min-w-[480px] sm:min-w-[640px] select-none touch-none"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            }}
          >
            {graphState.grid.map((row, rIdx) =>
              row.map((node, cIdx) => {
                const k = `${rIdx},${cIdx}`;
                const metric = showMetrics && step.cellMetrics?.[k];
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    onMouseDown={() => handleCellMouseDown(rIdx, cIdx)}
                    onMouseEnter={() => handleCellMouseEnter(rIdx, cIdx)}
                    className={`aspect-square rounded-[2px] border transition-colors duration-75 cursor-pointer flex items-center justify-center overflow-hidden ${getCellStyle(
                      node
                    )}`}
                  >
                    {metric &&
                      node.type !== 'start' &&
                      node.type !== 'target' && (
                        <span className="text-[8px] font-mono font-bold text-white/90 leading-none">
                          {metric.h !== undefined
                            ? metric.g + metric.h
                            : metric.g}
                        </span>
                      )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-zinc-950/90 border border-zinc-800/80 rounded-xl px-3.5 py-2 text-center">
          <p className="font-mono text-xs text-indigo-300 truncate">
            {step.description}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div
      className="max-w-[1440px] w-full space-y-5 animate-fade-in"
      onMouseUp={() => setDragMode('none')}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-zinc-800 rounded-lg px-6 py-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">
              {compareMeta
                ? `${primaryMeta.name} vs. ${compareMeta.name}`
                : primaryMeta.name}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {rows} × {cols} ({rows * cols} nodes)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Drag Start (Green) / Target (Red) to move • Click/drag empty cells
            for walls
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={toggleMute}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
              !isMuted
                ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>

          {cols <= 24 && (
            <button
              onClick={() => setShowMetrics((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                showMetrics
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Hash className="w-3.5 h-3.5" /> Show f/g Cost
            </button>
          )}

          <button
            onClick={() =>
              setGraphState(generateGraphGrid(rows, cols, 0, false, 'maze'))
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5" /> Generate Maze
          </button>

          <button
            onClick={() =>
              setGraphState(
                generateGraphGrid(
                  rows,
                  cols,
                  config.wallDensity ?? 0.24,
                  config.includeWeights ?? true,
                  config.mapPreset ?? 'random'
                )
              )
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> New Map
          </button>

          <button
            onClick={clearWalls}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" /> Clear Walls
          </button>

          <button
            onClick={onEditParams}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/40 hover:bg-indigo-600/30 text-xs font-medium text-indigo-300 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Edit Parameters
          </button>
        </div>
      </div>

      {/* Post-Race Summary Banner */}
      {raceFinished && compareMeta && finalPrimary && finalCompare && (
        <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-amber-950/60 border border-indigo-500/40 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider font-bold text-amber-300">
                Graph Race Complete • Exploration Efficiency
              </div>
              <p className="text-sm text-slate-200 mt-0.5">
                <strong>{primaryMeta.name}</strong> explored{' '}
                <span className="font-mono font-bold text-indigo-300">
                  {finalPrimary.nodesExplored}
                </span>{' '}
                nodes (Cost: {finalPrimary.pathCost || '∞'}) vs.{' '}
                <strong>{compareMeta.name}</strong> exploring{' '}
                <span className="font-mono font-bold text-amber-300">
                  {finalCompare.nodesExplored}
                </span>{' '}
                nodes (Cost: {finalCompare.pathCost || '∞'}).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400 bg-slate-900/60 border border-zinc-800/80 rounded-xl py-2.5 px-4">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" />{' '}
          Start (Draggable)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-rose-500 inline-block" />{' '}
          Target (Draggable)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-slate-700 inline-block" /> Wall
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-amber-950 border border-amber-700 inline-block" />{' '}
          Weight (5x)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-cyan-400 inline-block" />{' '}
          Frontier
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-indigo-500 inline-block" />{' '}
          Visited
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-amber-400 inline-block" />{' '}
          Final Path
        </span>
      </div>

      {/* Stage Layout */}
      {compareMeta && compareStep ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {renderGridBoard(primaryStep, primaryMeta.name, primarySteps.length)}
          {renderGridBoard(compareStep, compareMeta.name, compareSteps.length)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            {renderGridBoard(
              primaryStep,
              primaryMeta.name,
              primarySteps.length
            )}
          </div>

          <div className="bg-slate-900 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Code2 className="w-4 h-4 text-indigo-400" /> Live Execution
                Trace
              </div>

              <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3 font-mono text-xs space-y-1 overflow-x-auto">
                {primaryMeta.pseudocode.map((line, index) => {
                  const isActive = primaryStep.activeLine === index;
                  return (
                    <div
                      key={index}
                      className={`px-2.5 py-1.5 rounded-lg transition-colors whitespace-pre ${
                        isActive
                          ? 'bg-indigo-600/25 text-indigo-200 border-l-2 border-indigo-400 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      <span className="text-slate-600 select-none mr-2.5">
                        {index + 1}
                      </span>
                      {line}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="font-semibold text-slate-300">
                Complexity Profile
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-400">
                <div>
                  Best Time:{' '}
                  <span className="font-mono text-emerald-400">
                    {primaryMeta.timeComplexity.best}
                  </span>
                </div>
                <div>
                  Worst Time:{' '}
                  <span className="font-mono text-rose-400">
                    {primaryMeta.timeComplexity.worst}
                  </span>
                </div>
                <div>
                  Average:{' '}
                  <span className="font-mono text-amber-400">
                    {primaryMeta.timeComplexity.average}
                  </span>
                </div>
                <div>
                  Space:{' '}
                  <span className="font-mono text-indigo-400">
                    {primaryMeta.spaceComplexity}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Playback Transport Bar */}
      <div className="bg-slate-900 border border-zinc-800 rounded-lg p-5 space-y-4">
        <input
          type="range"
          min={0}
          max={Math.max(maxSteps - 1, 0)}
          value={currentStepIdx}
          onChange={(e) => {
            setIsPlaying(false);
            setCurrentStepIdx(Number(e.target.value));
          }}
          className="w-full accent-indigo-500 cursor-pointer"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx(0);
              }}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx((prev) => Math.max(0, prev - 1));
              }}
              disabled={currentStepIdx === 0}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={togglePlayPause}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" /> Pause
                </>
              ) : isAtEnd ? (
                <>
                  <RotateCcw className="w-4 h-4" /> Replay
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" /> Play
                </>
              )}
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx((prev) => Math.min(maxSteps - 1, prev + 1));
              }}
              disabled={currentStepIdx >= maxSteps - 1}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Speed:</span>
            {[
              { label: 'Slow', ms: 80 },
              { label: 'Normal', ms: 25 },
              { label: 'Fast', ms: 8 },
              { label: 'Turbo', ms: 1 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => setSpeedMs(preset.ms)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  speedMs === preset.ms
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-slate-400 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}