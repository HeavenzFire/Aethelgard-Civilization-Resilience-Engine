
import React from 'react';
import { CivilizationState, FactorType } from '../types';
import { FACTOR_METADATA } from '../constants';

interface ControlPanelProps {
  state: CivilizationState;
  onChange: (factor: FactorType, value: number) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ state, onChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {(Object.keys(FACTOR_METADATA) as FactorType[]).map((factor) => {
        const meta = FACTOR_METADATA[factor];
        return (
          <div key={factor} className="glass p-4 rounded-xl border border-white/5 transition-all hover:border-white/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${meta.bg}`}>
                  <i className={`fa-solid ${meta.icon} ${meta.color}`}></i>
                </div>
                <span className="text-sm font-medium text-gray-300">{meta.label}</span>
              </div>
              <span className={`text-xs mono font-bold ${meta.color}`}>{state[factor]}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={state[factor]}
              onChange={(e) => onChange(factor, parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        );
      })}
    </div>
  );
};

export default ControlPanel;
