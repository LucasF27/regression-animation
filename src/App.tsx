import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, RefreshCw, Settings2, Info } from 'lucide-react';
import RegressionVis from './components/RegressionVis';
import type {
  Point,
  LinearParams,
  QuadraticParams,
  RegressionType
} from './utils/regression';
import {
  generateData,
  stepGradientDescentLinear,
  stepGradientDescentQuadratic,
  computeLossLinear,
  computeLossQuadratic
} from './utils/regression';

function App() {
  const [points, setPoints] = useState<Point[]>([]);
  const [modelType, setModelType] = useState<RegressionType>('linear');
  
  // Model Parameters
  const [linearParams, setLinearParams] = useState<LinearParams>({ w: 0, b: 0 });
  const [quadraticParams, setQuadraticParams] = useState<QuadraticParams>({ a: 0, b: 0, c: 0 });
  
  // Training State
  const [learningRate, setLearningRate] = useState<number>(0.001);
  const [iteration, setIteration] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  
  const requestRef = useRef<number | null>(null);

  // Initialize data
  const resetSimulation = useCallback(() => {
    // Generate new data or keep existing?
    // Usually "Reset" implies resetting params. "Regenerate" implies new data.
    // Let's reset params.
    setLinearParams({ w: 0, b: 0 });
    setQuadraticParams({ a: 0, b: 0, c: 0 });
    setIteration(0);
    setIsPlaying(false);
  }, []);

  const regenerateData = useCallback(() => {
    const newPoints = generateData(20, modelType);
    console.log('Generated Points:', newPoints); // Log points to console for debugging
    setPoints(newPoints);
    resetSimulation();
  }, [modelType, resetSimulation]);

  // Initial load
  useEffect(() => {
    regenerateData();
  }, [modelType]); // When model type changes, we regenerate data suitable for it? Or keep same data?
  // The prompt says "Make it possible to simulate a quadratic regression as well". 
  // It's interesting to see linear regression fail on quadratic data.
  // But for now, let's regenerate data when switching modes to show "ideal" cases, 
  // but maybe add a toggle later. For complexity, let's stick to regenerating relative to mode for now.
  // Actually, keeping data is better for comparison. 
  // But if I generated linear data, quadratic regression handles it fine (a=0).
  // If I generated quadratic data, linear regression fails.
  // Let's stick to regenerating for now to ensure clear examples.

  const performStep = useCallback(() => {
    if (modelType === 'linear') {
      setLinearParams(prev => stepGradientDescentLinear(points, prev, learningRate));
    } else {
      setQuadraticParams(prev => stepGradientDescentQuadratic(points, prev, learningRate));
    }
    setIteration(prev => prev + 1);
  }, [modelType, points, learningRate]);

  const animate = useCallback(() => {
    performStep();
    requestRef.current = requestAnimationFrame(animate);
  }, [performStep]);

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isPlaying, animate]);

  // Calculate current loss
  const currentLoss = modelType === 'linear' 
    ? computeLossLinear(points, linearParams) 
    : computeLossQuadratic(points, quadraticParams);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Settings2 className="w-6 h-6 text-blue-600" />
          Regression Analysis Output
        </h1>
        <div className="text-sm text-gray-500">
          Iterations: <span className="font-mono font-medium text-gray-900">{iteration}</span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Visualization Area */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1">
            <RegressionVis 
              points={points} 
              modelType={modelType}
              linearParams={linearParams}
              quadraticParams={quadraticParams}
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-gray-400" />
              Model Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-xs text-blue-600 uppercase font-bold tracking-wider">Loss (MSE)</div>
                <div className="text-xl font-mono text-blue-900">{currentLoss.toFixed(4)}</div>
              </div>
              
              {modelType === 'linear' ? (
                <>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Slope (w)</div>
                    <div className="text-xl font-mono text-gray-900">{linearParams.w.toFixed(4)}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Intercept (b)</div>
                    <div className="text-xl font-mono text-gray-900">{linearParams.b.toFixed(4)}</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">a (x²)</div>
                    <div className="text-xl font-mono text-gray-900">{quadraticParams.a.toFixed(4)}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">b (x)</div>
                    <div className="text-xl font-mono text-gray-900">{quadraticParams.b.toFixed(4)}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">c (const)</div>
                    <div className="text-xl font-mono text-gray-900">{quadraticParams.c.toFixed(4)}</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Controls Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold mb-4">Configuration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model Type</label>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setModelType('linear')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                      modelType === 'linear' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Linear
                  </button>
                  <button
                    onClick={() => setModelType('quadratic')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                      modelType === 'quadratic' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Quadratic
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Learning Rate: <span className="font-mono text-gray-500">{learningRate}</span>
                </label>
                <input
                  type="range"
                  min="0.0001"
                  max="0.03"
                  step="0.0001"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button
                  onClick={regenerateData}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Regenerate Data
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold mb-4">Controls</h3>
            
            <div className="flex gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors ${
                  isPlaying 
                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' 
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-5 h-5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" /> Play
                  </>
                )}
              </button>
              
              <button
                onClick={performStep}
                disabled={isPlaying}
                className="py-3 px-4 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                title="Single Step"
              >
                <SkipForward className="w-5 h-5" />
              </button>
              
              <button
                onClick={resetSimulation}
                className="py-3 px-4 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg"
                title="Reset Parameters"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
               <details className="text-sm">
                 <summary className="cursor-pointer text-gray-600 font-medium select-none mb-2">Show Data Points</summary>
                 <div className="bg-gray-50 p-2 rounded max-h-40 overflow-y-auto font-mono text-xs border border-gray-200">
                   {points.map((p, i) => (
                     <div key={i} className="flex justify-between py-0.5 border-b border-gray-100 last:border-0 hover:bg-gray-100">
                       <span className="text-gray-500">#{i + 1}</span>
                       <span className="text-blue-700">x: {p.x.toFixed(2)}</span>
                       <span className="text-green-700">y: {p.y.toFixed(2)}</span>
                     </div>
                   ))}
                 </div>
               </details>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

