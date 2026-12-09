import { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  SlidersHorizontal,
  Code2,
  Trophy,
  Volume2,
  VolumeX,
  Eye,
} from 'lucide-react';
import type {
  AlgorithmType,
  AnimationStep,
  Category,
  VisualizerConfig,
} from '../types/visualizer';
import { ALGORITHM_META } from '../data/algorithmMeta';
import { soundEngine } from '../utils/soundEngine';
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateShellSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateHeapSortSteps,
  generateCountingSortSteps,
  generateRadixSortSteps,
  generateBucketSortSteps,
} from '../algorithms/sorting';
import {
  generateLinearSearchSteps,
  generateBinarySearchSteps,
  generateJumpSearchSteps,
  generateInterpolationSearchSteps,
} from '../algorithms/searching';

interface VisualizerStageProps {
  config: VisualizerConfig;
  onEditParams: () => void;
}

function buildStepsForAlgo(
  algo: AlgorithmType,
  arr: number[],
  target?: number
): AnimationStep[] {
  switch (algo) {
    case 'bubble':
      return generateBubbleSortSteps(arr);
    case 'selection':
      return generateSelectionSortSteps(arr);
    case 'insertion':
      return generateInsertionSortSteps(arr);
    case 'shell':
      return generateShellSortSteps(arr);
    case 'merge':
      return generateMergeSortSteps(arr);
    case 'quick':
      return generateQuickSortSteps(arr);
    case 'heap':
      return generateHeapSortSteps(arr);
    case 'counting':
      return generateCountingSortSteps(arr);
    case 'radix':
      return generateRadixSortSteps(arr);
    case 'bucket':
      return generateBucketSortSteps(arr);
    case 'linear':
      return generateLinearSearchSteps(arr, target ?? arr[0]);
    case 'binary':
      return generateBinarySearchSteps(arr, target ?? arr[0]);
    case 'jump':
      return generateJumpSearchSteps(arr, target ?? arr[0]);
    case 'interpolation':
      return generateInterpolationSearchSteps(arr, target ?? arr[0]);
    default:
      return [];
  }
}

function derivePointers(
  step: AnimationStep,
  category: Category
): Record<number, string> {
  const tags: Record<number, string> = { ...(step.pointers ?? {}) };
  if (category === 'searching') {
    if (step.swapping.length === 2) {
      tags[step.swapping[0]] = 'L';
      tags[step.swapping[1]] = 'R';
    }
    if (step.comparing.length === 1) {
      tags[step.comparing[0]] = 'Mid';
    }
  } else {
    if (step.swapping.length === 2) {
      tags[step.swapping[0]] = '↔';
      tags[step.swapping[1]] = '↔';
    }
  }
  return tags;
}

export default function VisualizerStage({
  config,
  onEditParams,
}: VisualizerStageProps) {
  const primaryMeta = ALGORITHM_META[config.algorithm];
  const compareMeta = config.compareAlgorithm
    ? ALGORITHM_META[config.compareAlgorithm]
    : null;

  const primarySteps = useMemo(
    () =>
      buildStepsForAlgo(
        config.algorithm,
        config.customArray,
        config.targetValue
      ),
    [config]
  );

  const compareSteps = useMemo(
    () =>
      config.compareAlgorithm
        ? buildStepsForAlgo(
            config.compareAlgorithm,
            config.customArray,
            config.targetValue
          )
        : [],
    [config]
  );

  const maxSteps = Math.max(primarySteps.length, compareSteps.length);

  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(config.speedMs);
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.isMuted());
  const [colorblindMode, setColorblindMode] = useState<boolean>(
    () => localStorage.getItem('algoscope_cb') === 'true'
  );

  useEffect(() => {
    setCurrentStepIdx(0);
    setSpeedMs(config.speedMs);
    setIsPlaying(false);
  }, [config]);

  // Sonification on step change
  useEffect(() => {
    if (!isPlaying) return;
    const step = primarySteps[Math.min(currentStepIdx, primarySteps.length - 1)];
    if (!step) return;

    if (currentStepIdx === maxSteps - 1) {
      soundEngine.playSuccessSweep();
      return;
    }

    const activeIdx = step.swapping[0] ?? step.comparing[0];
    if (activeIdx !== undefined && step.array[activeIdx] !== undefined) {
      const maxVal = Math.max(...step.array, 1);
      soundEngine.playTone(
        step.array[activeIdx],
        1,
        maxVal,
        step.swapping.length > 0 ? 'sawtooth' : 'triangle',
        0.04
      );
    }
  }, [currentStepIdx, isPlaying, primarySteps, maxSteps]);

  // Playback loop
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

  const toggleColorblind = () => {
    const next = !colorblindMode;
    setColorblindMode(next);
    localStorage.setItem('algoscope_cb', String(next));
  };

  const togglePlayPause = () => {
    if (currentStepIdx >= maxSteps - 1) {
      setCurrentStepIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  // Keyboard shortcuts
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

  const raceFinished = Boolean(compareMeta && currentStepIdx >= maxSteps - 1);
  const isAtEnd = currentStepIdx >= maxSteps - 1;

  const renderCanvas = (
    step: AnimationStep,
    title: string,
    totalStepsCount: number
  ) => {
    const maxValue = Math.max(...step.array, 1);
    const isFinished = currentStepIdx >= totalStepsCount - 1;
    const pointers = derivePointers(step, config.category);

    const getBarStyle = (
      value: number,
      idx: number
    ): { className: string; background?: string } => {
      if (colorblindMode) {
        if (step.sorted.includes(idx))
          return { className: 'bg-sky-400 border-sky-200' };
        if (step.swapping.includes(idx)) {
          return {
            className:
              'border-white shadow-[0_0_14px_rgba(244,63,94,0.75)] animate-bar-swap',
            background: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)',
          };
        }
        if (step.comparing.includes(idx))
          return { className: 'bg-yellow-300 border-yellow-100' };
        if (step.eliminated?.includes(idx))
          return { className: 'bg-zinc-800/30 opacity-20' };
        return { className: 'bg-indigo-500 border-indigo-300' };
      }

      if (step.swapping.includes(idx)) {
        return {
          className:
            'border-white shadow-[0_0_14px_rgba(244,63,94,0.75)] animate-bar-swap',
          background: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)',
        };
      }
      if (step.comparing.includes(idx)) {
        return {
          className:
            'border-white shadow-[0_0_14px_rgba(250,204,21,0.75)] scale-y-[1.02]',
          background: 'linear-gradient(180deg, #fde047 0%, #eab308 100%)',
        };
      }
      if (step.eliminated?.includes(idx)) {
        return { className: 'bg-zinc-800/30 opacity-20' };
      }

      const ratio = Math.min(1, Math.max(0, value / maxValue));
      const hue = Math.round(195 + ratio * 125);

      if (step.sorted.includes(idx)) {
        return {
          className:
            'border-emerald-200/80 shadow-[0_0_10px_rgba(16,185,129,0.35)]',
          background: 'linear-gradient(180deg, #34d399 0%, #059669 100%)',
        };
      }

      return {
        className: 'border-white/20',
        background: `linear-gradient(180deg, hsl(${hue}, 88%, 64%) 0%, hsl(${hue}, 78%, 44%) 100%)`,
      };
    };

    return (
      <div className="bg-zinc-900/95 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white">{title}</h3>
              {isFinished && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <Trophy className="w-3 h-3" /> Done ({totalStepsCount} steps)
                </span>
              )}
              {step.bucketInfo && !isFinished && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  {step.bucketInfo}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Frame {Math.min(currentStepIdx + 1, totalStepsCount)} /{' '}
              {totalStepsCount}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-amber-400">
              Comp: {step.comparisons}
            </span>
            {config.category === 'sorting' && (
              <span className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-rose-400">
                Writes: {step.swaps}
              </span>
            )}
          </div>
        </div>

        {/* Bars + Floating Pointer Badges */}
        <div
          className={`${
            compareMeta ? 'h-60' : 'h-52 sm:h-72 lg:h-84'
          } flex items-end justify-center gap-1 overflow-hidden pt-2`}
        >
          {step.array.map((value, idx) => {
            const heightPercent = Math.max((value / maxValue) * 100, 8);
            const showLabel = step.array.length <= (compareMeta ? 12 : 18);
            const tag = pointers[idx];
            const barStyle = getBarStyle(value, idx);

            return (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center justify-end h-full max-w-12"
              >
                {showLabel && (
                  <span className="text-[10px] font-mono text-zinc-300 mb-1">
                    {value}
                  </span>
                )}
                <div
                  style={{
                    height: `${heightPercent}%`,
                    background: barStyle.background,
                  }}
                  className={`w-full rounded-t-md border-t transition-all duration-100 ${barStyle.className}`}
                />
                <div className="h-4 mt-1 flex items-center justify-center">
                  {tag ? (
                    <span className="px-1 rounded text-[9px] font-mono font-bold bg-zinc-800 text-amber-300 border border-zinc-700">
                      {tag}
                    </span>
                  ) : showLabel ? (
                    <span className="text-[9px] font-mono text-zinc-600">
                      {idx}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-zinc-950/90 border border-zinc-800/80 rounded-xl px-3.5 py-2 text-center">
          <p className="font-mono text-xs text-indigo-300 truncate">
            {step.description}
          </p>
        </div>

        {/* Live Array & Final Sorted Result Strip */}
        <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl px-3 py-2 flex items-center gap-2 overflow-x-auto">
          <span
            className={`text-[10px] font-mono uppercase tracking-wider shrink-0 px-2 py-0.5 rounded font-semibold ${
              isFinished
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
            }`}
          >
            {isFinished
              ? config.category === 'searching'
                ? 'Final State'
                : 'Sorted Result'
              : 'Array'}
          </span>
          <div className="flex items-center gap-1 font-mono text-[11px]">
            {step.array.map((val, idx) => {
              const active =
                step.swapping.includes(idx) || step.comparing.includes(idx);
              const done = step.sorted.includes(idx);
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded transition-colors shrink-0 ${
                    active
                      ? 'bg-amber-400 text-zinc-950 font-bold'
                      : done
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                      : 'bg-zinc-900 text-zinc-300'
                  }`}
                >
                  {val}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-[1440px] w-full space-y-5 animate-fade-in">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900/95 border border-zinc-800 rounded-lg px-6 py-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">
              {compareMeta
                ? `${primaryMeta.name} vs. ${compareMeta.name}`
                : primaryMeta.name}
            </h2>
            {config.category === 'searching' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Target: {config.targetValue}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            [Space] Play/Pause/Replay • [←/→] Step • [R] Reset • [M] Sound
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            title="Toggle Sound (M)"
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
            {isMuted ? 'Muted' : 'Sound On'}
          </button>

          <button
            onClick={toggleColorblind}
            title="High-Contrast Colorblind Palette"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
              colorblindMode
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {colorblindMode ? 'High-Contrast' : 'Standard Colors'}
          </button>

          <button
            onClick={onEditParams}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Edit Parameters
          </button>
        </div>
      </div>

      {/* Post-Race Summary Banner */}
      {raceFinished && compareMeta && (
        <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-amber-950/60 border border-indigo-500/40 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider font-bold text-amber-300">
                Race Complete • Efficiency Comparison
              </div>
              <p className="text-sm text-slate-200 mt-0.5">
                {primarySteps.length === compareSteps.length ? (
                  <>
                    Both algorithms finished in{' '}
                    <strong>{primarySteps.length} steps</strong>!
                  </>
                ) : primarySteps.length < compareSteps.length ? (
                  <>
                    <strong>{primaryMeta.name}</strong> won in{' '}
                    <span className="text-emerald-400 font-mono font-bold">
                      {primarySteps.length}
                    </span>{' '}
                    steps vs.{' '}
                    <span className="text-rose-400 font-mono">
                      {compareSteps.length}
                    </span>{' '}
                    steps for <strong>{compareMeta.name}</strong>!
                  </>
                ) : (
                  <>
                    <strong>{compareMeta.name}</strong> won in{' '}
                    <span className="text-emerald-400 font-mono font-bold">
                      {compareSteps.length}
                    </span>{' '}
                    steps vs.{' '}
                    <span className="text-rose-400 font-mono">
                      {primarySteps.length}
                    </span>{' '}
                    steps for <strong>{primaryMeta.name}</strong>!
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stage Layout */}
      {compareMeta && compareStep ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {renderCanvas(primaryStep, primaryMeta.name, primarySteps.length)}
          {renderCanvas(compareStep, compareMeta.name, compareSteps.length)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            {renderCanvas(primaryStep, primaryMeta.name, primarySteps.length)}
          </div>

          <div className="bg-zinc-900/95 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between space-y-5">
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

      {/* Playback Controls */}
      <div className="bg-zinc-900/95 border border-zinc-800 rounded-lg p-5 space-y-4">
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
              { label: '0.5x', ms: 400 },
              { label: '1x', ms: 120 },
              { label: '2x', ms: 50 },
              { label: '5x', ms: 15 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setSpeedMs(preset.ms);
                  localStorage.setItem('algoscope_speed', String(preset.ms));
                }}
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