export type Category = 'sorting' | 'searching' | 'trees';

export type SortingAlgo =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'merge'
  | 'quick'
  | 'heap'
  | 'radix'
  | 'bucket'
  | 'shell'
  | 'counting';

export type SearchingAlgo =
  | 'linear'
  | 'binary'
  | 'jump'
  | 'interpolation'
  | 'bfs'
  | 'dfs'
  | 'dijkstra'
  | 'astar'
  | 'beam'
  | 'bidirectional';

export type TreeAlgo =
  | 'inorder'
  | 'preorder'
  | 'postorder'
  | 'levelorder'
  | 'zigzag'
  | 'boundary'
  | 'morris'
  | 'bst-search';

export type AlgorithmType = SortingAlgo | SearchingAlgo | TreeAlgo;

export type DatasetPreset = 'random' | 'nearly-sorted' | 'reversed' | 'few-unique';
export type MapPreset = 'random' | 'maze' | 'bottleneck';

export interface AnimationStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  eliminated?: number[];
  description: string;
  activeLine: number;
  comparisons: number;
  swaps: number;
  bucketInfo?: string;
  pointers?: Record<number, string>;
}

export type CellType = 'empty' | 'wall' | 'weight' | 'start' | 'target';

export interface GridNode {
  row: number;
  col: number;
  type: CellType;
  weight: number;
}

export interface GridStep {
  visited: string[];
  frontier: string[];
  path: string[];
  current: string | null;
  description: string;
  activeLine: number;
  nodesExplored: number;
  pathCost: number;
  cellMetrics?: Record<string, { g: number; h?: number }>;
}

export interface BSTNodeData {
  id: string;
  value: number;
  leftId: string | null;
  rightId: string | null;
  x: number; // Pixel X coordinate (Inorder-rank spaced)
  y: number; // Pixel Y coordinate (Depth spaced)
  depth: number;
}

export interface TreeStep {
  currentNodeId: string | null;
  visitingPath: string[];
  visitedNodeIds: string[];
  eliminatedNodeIds?: string[]; // Dimmed branches during BST Search
  threadEdges?: { from: string; to: string }[]; // Dashed edges for Morris Traversal
  outputSequence: number[];
  description: string;
  activeLine: number;
}

export interface VisualizerConfig {
  category: Category;
  algorithm: AlgorithmType;
  compareAlgorithm?: AlgorithmType;
  arraySize: number;
  speedMs: number;
  customArray: number[];
  targetValue?: number;
  gridRows?: number;
  gridCols?: number;
  wallDensity?: number;
  includeWeights?: boolean;
  beamWidth?: number;
  mapPreset?: MapPreset;
}

export interface AlgorithmMeta {
  name: string;
  mode: 'array' | 'grid' | 'tree';
  timeComplexity: {
    best: string;
    average: string;
    worst: string;
  };
  spaceComplexity: string;
  pseudocode: string[];
}