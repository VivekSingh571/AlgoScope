import { useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import type { Category, VisualizerConfig } from './types/visualizer';
import { ALGORITHM_META } from './data/algorithmMeta';
import HomeScreen from './components/HomeScreen';
import AlgoSelect from './components/AlgoSelect';
import VisualizerStage from './components/VisualizerStage';
import GraphVisualizerStage from './components/GraphVisualizerStage';
import TreeVisualizerStage from './components/TreeVisualizerStage';

type Screen = 'home' | 'configure' | 'visualize';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedCategory, setSelectedCategory] = useState<Category>('sorting');
  const [config, setConfig] = useState<VisualizerConfig | null>(null);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const handleSelectCategory = (category: Category) => {
    setSelectedCategory(category);
    setScreen('configure');
  };

  const handleStartVisualization = (newConfig: VisualizerConfig) => {
    setConfig(newConfig);
    setScreen('visualize');
  };

  const mode = config ? ALGORITHM_META[config.algorithm].mode : 'array';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <button
          onClick={() => setScreen('home')}
          className="text-xl font-bold tracking-tight text-indigo-400 hover:text-indigo-300 cursor-pointer"
        >
          AlgoScope
        </button>

        <div className="flex items-center gap-4 text-sm">
          <button
            onClick={() => setShowShortcuts(true)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <Keyboard className="w-4 h-4" /> Shortcuts
          </button>

          {screen !== 'home' && (
            <>
              <button
                onClick={() => setScreen('home')}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                Change Category
              </button>
              {screen === 'visualize' && (
                <button
                  onClick={() => setScreen('configure')}
                  className="text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  Edit Parameters
                </button>
              )}
            </>
          )}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        {screen === 'home' && <HomeScreen onSelect={handleSelectCategory} />}
        {screen === 'configure' && (
          <AlgoSelect
            category={selectedCategory}
            initialConfig={config}
            onStart={handleStartVisualization}
            onBack={() => setScreen('home')}
          />
        )}
        {screen === 'visualize' &&
          config &&
          (mode === 'tree' ? (
            <TreeVisualizerStage
              config={config}
              onEditParams={() => setScreen('configure')}
            />
          ) : mode === 'grid' ? (
            <GraphVisualizerStage
              config={config}
              onEditParams={() => setScreen('configure')}
            />
          ) : (
            <VisualizerStage
              config={config}
              onEditParams={() => setScreen('configure')}
            />
          ))}
      </main>

      {showShortcuts && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-indigo-400" /> Keyboard & Mouse Controls
              </h3>
              <button
                onClick={() => setShowShortcuts(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              {[
                { key: 'Space', desc: 'Play / Pause animation' },
                { key: '← / →', desc: 'Step backward / forward one frame' },
                { key: 'R', desc: 'Reset visualization to frame 1' },
                { key: 'M', desc: 'Mute / Unmute Web Audio synthesizer' },
                { key: 'Drag Green/Red', desc: 'Reposition Start or Target node on graph' },
                { key: 'Click / Drag', desc: 'Draw or erase obstacle walls on graph' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-slate-300">{item.desc}</span>
                  <kbd className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 font-mono text-xs text-indigo-300">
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