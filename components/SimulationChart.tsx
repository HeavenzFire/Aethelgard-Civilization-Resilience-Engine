
import React from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { CivilizationState, SimulationResult } from '../types';

interface SimulationChartProps {
  state: CivilizationState;
  history: SimulationResult[];
  year: number;
}

const SimulationChart: React.FC<SimulationChartProps> = ({ state, history, year }) => {
  // Use the historical data recorded by the App
  const data = history;

  return (
    <div className="w-full h-80 glass rounded-xl p-4 gold-glow relative overflow-hidden">
      <div className="absolute top-4 right-4 z-10">
        <div className="px-3 py-1 bg-blue-500/20 rounded-full border border-blue-500/30 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
          <span className="text-[10px] mono text-blue-300 font-bold">LIVE TELEMETRY</span>
        </div>
      </div>
      <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-microchip text-blue-500"></i>
        Historical Trajectory (Year {year})
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorStability" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorResilience" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} opacity={0.3} />
          <XAxis dataKey="year" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} hide />
          <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
            itemStyle={{ color: '#f3f4f6' }}
            labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
          />
          <Area type="monotone" isAnimationActive={false} dataKey="stability" stroke="#3b82f6" fillOpacity={1} fill="url(#colorStability)" strokeWidth={2} name="Stability" />
          <Area type="monotone" isAnimationActive={false} dataKey="resilience" stroke="#10b981" fillOpacity={1} fill="url(#colorResilience)" strokeWidth={2} name="Resilience" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SimulationChart;
