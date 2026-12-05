import { ArrowUpDown, Search, GitFork, ArrowRight } from 'lucide-react';
import type { Category } from '../types/visualizer';

interface HomeScreenProps {
  onSelect: (category: Category) => void;
}

export default function HomeScreen({ onSelect }: HomeScreenProps) {
  return (
    <div className="max-w-6xl w-full space-y-8 animate-fade-in">
      <div className="text-center space-y-3">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          Algorithm Visualizer
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Step through classic computer science algorithms frame by frame. Choose a domain below to configure your dataset, graph, or tree.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {/* Sorting Card */}
        <button
          onClick={() => onSelect('sorting')}
          className="group text-left p-8 rounded-lg bg-zinc-900/95 border border-zinc-800 hover:border-indigo-500/70 hover:bg-zinc-900/95/80 transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-lg"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <ArrowUpDown className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white">Sorting Algorithms</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Visualize 10 sorting algorithms including Quick, Merge, Heap, Radix, and Bucket Sort, or race two algorithms side-by-side.
            </p>
          </div>
          <div className="mt-8 flex items-center text-indigo-400 font-medium text-sm group-hover:translate-x-1 transition-transform">
            Configure Sorting <ArrowRight className="w-4 h-4 ml-2" />
          </div>
        </button>

        {/* Searching & Pathfinding Card */}
        <button
          onClick={() => onSelect('searching')}
          className="group text-left p-8 rounded-lg bg-zinc-900/95 border border-zinc-800 hover:border-emerald-500/70 hover:bg-zinc-900/95/80 transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-lg"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Search className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white">Searching & Graphs</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Compare 1D array searches (Binary, Jump, Interpolation) and 2D weighted pathfinding (BFS, DFS, Dijkstra, A*, Beam, Bidirectional BFS).
            </p>
          </div>
          <div className="mt-8 flex items-center text-emerald-400 font-medium text-sm group-hover:translate-x-1 transition-transform">
            Configure Searching <ArrowRight className="w-4 h-4 ml-2" />
          </div>
        </button>

        {/* Tree Traversals Card */}
        <button
          onClick={() => onSelect('trees')}
          className="group text-left p-8 rounded-lg bg-zinc-900/95 border border-zinc-800 hover:border-amber-500/70 hover:bg-zinc-900/95/80 transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-lg"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <GitFork className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white">Tree Traversals</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Build a Binary Search Tree, insert new keys live, and trace recursive call stacks across Inorder, Preorder, Postorder, and Level-Order.
            </p>
          </div>
          <div className="mt-8 flex items-center text-amber-400 font-medium text-sm group-hover:translate-x-1 transition-transform">
            Configure Trees <ArrowRight className="w-4 h-4 ml-2" />
          </div>
        </button>
      </div>
    </div>
  );
}