
import React from 'react';
import { CoachConfig } from '../types';

interface SettingsProps {
  config: CoachConfig;
  onChange: (config: CoachConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ config, onChange }) => {
  return (
    <div className="p-4 space-y-6">
      <h3 className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">Coach Profile</h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-zinc-900 rounded-xl border border-zinc-800">
          <div>
            <div className="text-xs font-bold text-white uppercase">Real-World Search</div>
            <div className="text-[10px] text-zinc-500">Access latest fitness data</div>
          </div>
          <button 
            onClick={() => onChange({...config, useSearch: !config.useSearch})}
            className={`w-10 h-5 rounded-full relative transition-colors ${config.useSearch ? 'bg-green-500' : 'bg-zinc-700'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${config.useSearch ? 'right-1' : 'left-1'}`}></div>
          </button>
        </div>

        <div>
          <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-2">Training Philosophy</label>
          <div className="grid grid-cols-2 gap-2">
            {['Encouraging', 'Drill Sergeant', 'Zen', 'Technical'].map(s => (
              <button
                key={s}
                onClick={() => onChange({ ...config, style: s as any })}
                className={`px-3 py-2 rounded-xl text-[10px] font-bold border transition-all ${
                  config.style === s ? 'bg-zinc-100 text-black border-white shadow-lg' : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-2">Target Intensity</label>
          <div className="flex gap-2">
            {['Low', 'Moderate', 'High', 'Elite'].map(i => (
              <button
                key={i}
                onClick={() => onChange({ ...config, intensity: i as any })}
                className={`flex-1 py-1.5 rounded-lg text-[9px] font-black border uppercase tracking-tighter ${
                  config.intensity === i ? 'bg-green-500/10 border-green-500 text-green-500' : 'bg-zinc-900 border-zinc-800 text-zinc-600'
                }`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
