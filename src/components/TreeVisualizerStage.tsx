import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  SlidersHorizontal,
  Code2,
  Plus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { TreeStep, VisualizerConfig } from '../types/visualizer';
import { ALGORITHM_META } from '../data/algorithmMeta';
import { soundEngine } from '../utils/soundEngine';
import {
  buildBSTFromValues,
  generateInorderSteps,
  generatePreorderSteps,
  generatePostorderSteps,
  generateLevelOrderSteps,
  generateZigzagSteps,
  generateBoundarySteps,
  generateMorrisSteps,
  generateBSTSearchSteps,
} from '../algorithms/treeTraversal';

interface TreeVisualizerStageProps {
  config: VisualizerConfig;
  onEditParams: () => void;
}

export default function TreeVisualizerStage({
  config,
  onEditParams,
}: TreeVisualizerStageProps) {
  const meta = ALGORITHM_META[config.algorithm];
  const [values, setValues] = useState<number[]>(config.customArray);
  const [newNodeVal, setNewNodeVal] = useState<string>('');
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.isMuted());
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setValues(config.customArray);
  }, [config]);

  const { nodes, rootId, edges, width, height } = useMemo(
    () => buildBSTFromValues(values),
    [values]
  );

  const steps: TreeStep[] = useMemo(() => {
    switch (config.algorithm) {
      case 'inorder':
        return generateInorderSteps(nodes, rootId);
      case 'preorder':
        return generatePreorderSteps(nodes, rootId);
      case 'postorder':
        return generatePostorderSteps(nodes, rootId);
      case 'levelorder':
        return generateLevelOrderSteps(nodes, rootId);
      case 'zigzag':
        return generateZigzagSteps(nodes, rootId);
      case 'boundary':
        return generateBoundarySteps(nodes, rootId);
      case 'morris':
        return generateMorrisSteps(nodes, rootId);
      case 'bst-search':
        return generateBSTSearchSteps(
          nodes,
          rootId,
          config.targetValue ?? values[Math.floor(values.length / 2)] ?? 50
        );
      default:
        return [];
    }
  }, [nodes, rootId, config.algorithm, config.targetValue, values]);

  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(Math.max(config.speedMs, 250));

  useEffect(() => {
    setCurrentStepIdx(0);
    setSpeedMs(Math.max(config.speedMs, 250));
    setIsPlaying(false);
  }, [steps, config.speedMs]);

  // Auto-scroll viewport to keep the active node centered when tree is large
  useEffect(() => {
    const step = steps[currentStepIdx];
    const container = scrollContainerRef.current;
    if (!step?.currentNodeId || !nodes[step.currentNodeId] || !container)
      return;

    const activeNode = nodes[step.currentNodeId];
    const targetLeft = activeNode.x - container.clientWidth / 2;
    const targetTop = activeNode.y - container.clientHeight / 2;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [currentStepIdx, steps, nodes]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIdx === steps.length - 1) {
      soundEngine.playSuccessSweep();
      return;
    }
    const step = steps[currentStepIdx];
    if (step?.currentNodeId && nodes[step.currentNodeId]) {
      const val = nodes[step.currentNodeId].value;
      soundEngine.playTone(val, 1, 100, 'triangle', 0.06);
    }
  }, [currentStepIdx, isPlaying, steps, nodes]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIdx, steps.length, speedMs]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  const togglePlayPause = () => {
    if (currentStepIdx >= steps.length - 1) {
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
        if (currentStepIdx >= steps.length - 1) {
          setCurrentStepIdx(0);
          setIsPlaying(true);
        } else {
          setIsPlaying((prev) => !prev);
        }
      } else if (e.code === 'ArrowRight') {
        setIsPlaying(false);
        setCurrentStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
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
  }, [steps.length, isMuted, currentStepIdx]);

  const handleInsertNode = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(newNodeVal);
    if (!Number.isNaN(num) && num >= 1 && num <= 999 && !values.includes(num)) {
      setValues((prev) => [...prev, num]);
      setNewNodeVal('');
    }
  };

  const currentStep = steps[currentStepIdx] || {
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [],
    outputSequence: [],
    description: 'Ready',
    activeLine: -1,
  };

  const nodeList = Object.values(nodes);
  const isAtEnd = currentStepIdx >= steps.length - 1;

  return (
    <div className="max-w-[1440px] w-full space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-zinc-800 rounded-lg px-6 py-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">{meta.name}</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {nodeList.length} BST Nodes
            </span>
            {config.algorithm === 'bst-search' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Target: {config.targetValue}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Step {currentStepIdx + 1} of {steps.length} • Scrollable viewport
            prevents overlap at any tree depth
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleInsertNode} className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={999}
              value={newNodeVal}
              onChange={(e) => setNewNodeVal(e.target.value)}
              placeholder="Add key..."
              className="w-24 rounded-xl bg-zinc-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-xs font-semibold text-emerald-300 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Insert
            </button>
          </form>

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

          <button
            onClick={onEditParams}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Edit Parameters
          </button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between space-y-4">
          {/* Legend */}
          <div className="flex flex-wrap items-center justify-end gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-800 border border-slate-600 inline-block" />{' '}
              Unvisited
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500/30 border border-amber-400 inline-block" />{' '}
              Call Stack / Path
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />{' '}
              Active Node
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />{' '}
              Visited / Found
            </span>
          </div>

          {/* Scrollable Zero-Overlap Tree Viewport */}
          <div
            ref={scrollContainerRef}
            className="w-full h-64 sm:h-88 bg-zinc-950/80 border border-zinc-800/80 rounded-xl overflow-auto"
          >
            <div
              style={{ width: `${width}px`, height: `${height}px` }}
              className="relative mx-auto"
            >
              <svg
                width={width}
                height={height}
                className="absolute inset-0 pointer-events-none"
              >
                {edges.map((edge) => {
                  const from = nodes[edge.from];
                  const to = nodes[edge.to];
                  if (!from || !to) return null;
                  const isActiveEdge =
                    currentStep.visitingPath.includes(edge.from) &&
                    currentStep.visitingPath.includes(edge.to);
                  const isEliminated =
                    currentStep.eliminatedNodeIds?.includes(edge.to);

                  return (
                    <line
                      key={`${edge.from}-${edge.to}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={isActiveEdge ? '#818cf8' : '#334155'}
                      strokeOpacity={isEliminated ? 0.2 : 1}
                      strokeWidth={isActiveEdge ? 2.5 : 1.5}
                    />
                  );
                })}

                {/* Temporary Morris Traversal Threads */}
                {currentStep.threadEdges?.map((thread) => {
                  const from = nodes[thread.from];
                  const to = nodes[thread.to];
                  if (!from || !to) return null;
                  return (
                    <line
                      key={`thread-${thread.from}-${thread.to}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="#f59e0b"
                      strokeWidth={2}
                      strokeDasharray="5,4"
                    />
                  );
                })}
              </svg>

              {nodeList.map((node) => {
                const isCurrent = currentStep.currentNodeId === node.id;
                const isVisited = currentStep.visitedNodeIds.includes(node.id);
                const inStack = currentStep.visitingPath.includes(node.id);
                const isEliminated =
                  currentStep.eliminatedNodeIds?.includes(node.id);

                let style = 'bg-slate-900 border-slate-600 text-slate-200';
                if (isCurrent) {
                  style =
                    'bg-indigo-500 border-white text-white scale-115 shadow-lg shadow-indigo-500/40 z-20';
                } else if (isVisited) {
                  style =
                    'bg-emerald-500/90 border-emerald-300 text-slate-950 font-extrabold z-10';
                } else if (inStack) {
                  style =
                    'bg-amber-500/25 border-amber-400 text-amber-200 z-10';
                } else if (isEliminated) {
                  style =
                    'bg-zinc-950 border-zinc-800 text-slate-700 opacity-30';
                }

                return (
                  <div
                    key={node.id}
                    style={{ left: `${node.x}px`, top: `${node.y}px` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold transition-all duration-200 ${style}`}
                  >
                    {node.value}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Growing Output Sequence */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex flex-wrap items-center gap-2 min-h-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">
              {config.algorithm === 'bst-search'
                ? 'Checked Keys:'
                : 'Output Sequence:'}
            </span>
            {currentStep.outputSequence.length === 0 ? (
              <span className="text-xs font-mono text-slate-600">[ ]</span>
            ) : (
              currentStep.outputSequence.map((val, idx) => (
                <span
                  key={`${val}-${idx}`}
                  className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 font-mono text-xs font-bold text-emerald-300"
                >
                  {val}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Right 1/3: Pseudocode & Complexity */}
        <div className="bg-slate-900 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Code2 className="w-4 h-4 text-indigo-400" /> Live Execution Trace
            </div>

            <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3 font-mono text-xs space-y-1 overflow-x-auto">
              {meta.pseudocode.map((line, index) => {
                const isActive = currentStep.activeLine === index;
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
                  {meta.timeComplexity.best}
                </span>
              </div>
              <div>
                Worst Time:{' '}
                <span className="font-mono text-rose-400">
                  {meta.timeComplexity.worst}
                </span>
              </div>
              <div>
                Average:{' '}
                <span className="font-mono text-amber-400">
                  {meta.timeComplexity.average}
                </span>
              </div>
              <div>
                Space:{' '}
                <span className="font-mono text-indigo-400">
                  {meta.spaceComplexity}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step Log Banner */}
      <div className="bg-slate-900/90 border border-zinc-800 rounded-xl px-5 py-3 text-center">
        <p className="font-mono text-sm text-indigo-300">
          {currentStep.description}
        </p>
      </div>

      {/* Playback Controls */}
      <div className="bg-slate-900 border border-zinc-800 rounded-lg p-5 space-y-4">
        <input
          type="range"
          min={0}
          max={Math.max(steps.length - 1, 0)}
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
                setCurrentStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
              }}
              disabled={currentStepIdx >= steps.length - 1}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Speed:</span>
            {[
              { label: '0.5x', ms: 700 },
              { label: '1x', ms: 400 },
              { label: '2x', ms: 200 },
              { label: '4x', ms: 90 },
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