import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter,
} from 'recharts';
import type { Point, RegressionType, LinearParams, QuadraticParams } from '../utils/regression';
import { predictLinear, predictQuadratic } from '../utils/regression';

interface Props {
  points: Point[];
  modelType: RegressionType;
  linearParams: LinearParams;
  quadraticParams: QuadraticParams;
}

const RegressionVis: React.FC<Props> = ({ points, modelType, linearParams, quadraticParams }) => {
  
  const lineData = useMemo(() => {
    // Generate points for the line/curve
    const data = [];
    // We cover a bit more than the range of points (0 to 10)
    for (let x = -1; x <= 11; x += 0.5) {
      let y = 0;
      if (modelType === 'linear') {
        y = predictLinear(x, linearParams);
      } else {
        y = predictQuadratic(x, quadraticParams);
      }
      data.push({ x, yEstimate: y });
    }
    return data;
  }, [modelType, linearParams, quadraticParams]);

  const yDomain = useMemo(() => {
    if (!points || points.length === 0) return ['auto', 'auto'];
    const ys = points.map(p => p.y);
    const min = Math.min(...ys);
    const max = Math.max(...ys);
    // Add ~20% padding
    const padding = (max - min) * 0.2 + 2;
    return [min - padding, max + padding];
  }, [points]);

  // Merge points data for the chart, but we need separate series.
  // Recharts is a bit tricky with mixed data types if passed in one array, 
  // but ComposedChart can handle it if we are careful or use multiple data sources (which Recharts doesn't support directly on one chart easily)
  // Actually, we can just pass `points` to Scatter and `lineData` to Line if we accept they are different arrays?
  // No, ComposedChart takes one `data` prop usually. 
  // But we can trick it or just put everything in one Scatter and use another one?
  // Actually, Recharts components can take their own `data` prop!

  return (
    <div className="w-full h-[400px] bg-white rounded-lg shadow-sm p-4 border border-gray-200">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
          data={points} // This is for Scatter, Line will use its own data
        >
            
          <CartesianGrid stroke="#f5f5f5" />
          <XAxis type="number" dataKey="x" name="X" unit="" domain={[-1, 11]} allowDataOverflow={false} />
          <YAxis 
            type="number" 
            name="Y" 
            unit="" 
            domain={yDomain} 
            allowDataOverflow={false} 
            tickFormatter={(val) => val.toFixed(1)}
          />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
          
          <Line
            data={lineData} // Providing data directly to Line
            type="monotone"
            dataKey="yEstimate"
            stroke="#210e8d"
            dot={false}
            strokeWidth={3}
            activeDot={false}
            isAnimationActive={false} // Disable internal animation for smooth updates
          />
          
          <Scatter 
            name="Data Points" 
            // data={points} 
            // activeShape={{ fill: 'red' }}
            key="x"
            dataKey="y" // Scatter uses x and y from the data objects directly
            fill="#3b82f6" 
            fillOpacity={1}
            stroke="#2563eb"
            // shape="circle" // Default is circle, can customize if needed
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RegressionVis;
