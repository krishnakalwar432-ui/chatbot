
import React from 'react';
import { WorkoutStats } from '../types';

interface DashboardProps {
  stats: WorkoutStats;
  onUpdate: (stats: WorkoutStats) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, onUpdate }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-center">
        <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">Biometric Stack</h3>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></div>
          <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Live Sync</span>
        </div>
      </div>

      {/* Intensity HUD */}
      <div className="relative p-6 bg-zinc-900/40 rounded-[2.5rem] border border-white/5 overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl -translate-y-16 translate-x-16 group-hover:bg-green-500/10 transition-all duration-1000"></div>
        
        <div className="flex justify-between items-end mb-5">
          <div>
            <div className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-1.5 opacity-60">System Intensity</div>
            <div className="text-4xl font-black text-white tracking-tighter leading-none">
              {stats.intensityScore.toFixed(1)}<span className="text-sm text-zinc-500 ml-1">%</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[8px] font-black text-zinc-600 uppercase mb-1">State</div>
            <div className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${stats.intensityScore > 80 ? 'text-orange-500 border-orange-500/20 bg-orange-500/5' : 'text-green-500 border-green-500/20 bg-green-500/5'}`}>
              {stats.intensityScore > 80 ? 'Peak' : 'Flow'}
            </div>
          </div>
        </div>

        <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden flex p-0.5 border border-white/5">
          <div 
            className="h-full bg-gradient-to-r from-green-500 via-emerald-400 to-orange-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(34,197,94,0.4)]" 
            style={{ width: `${stats.intensityScore}%` }}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <MetricCard 
          label="Active Session" 
          value={formatTime(stats.duration)} 
          icon="fa-stopwatch" 
          color="text-blue-500"
        />
        <MetricCard 
          label="Metabolic Burn" 
          value={`${Math.floor(stats.calories)}`} 
          unit=" kcal"
          icon="fa-bolt" 
          color="text-orange-400"
        />
        <MetricCard 
          label="Heart Rate" 
          value={`${stats.heartRate}`} 
          unit=" bpm"
          icon="fa-heart-circle-bolt" 
          color="text-rose-500"
          isPulse={true}
        />
        <MetricCard 
          label="Neural Score" 
          value="9.9" 
          unit=" idx"
          icon="fa-brain" 
          color="text-purple-400"
        />
      </div>

      <div className="bg-white/5 rounded-[2rem] p-6 border border-white/5">
        <div className="flex items-center justify-between mb-5">
          <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Synergy Levels</span>
          <div className="flex gap-1">
             {[1,2,3,4,5].map(i => <div key={i} className={`w-1 h-3 rounded-full ${i <= 4 ? 'bg-green-500' : 'bg-zinc-800'}`}></div>)}
          </div>
        </div>
        <div className="space-y-4">
          <GoalItem label="Biomechanical Integrity" progress={94} color="bg-blue-500" />
          <GoalItem label="Force Distribution" progress={stats.intensityScore} color="bg-green-500" />
          <GoalItem label="Recovery Coefficient" progress={68} color="bg-emerald-600" />
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, unit, icon, color, isPulse }: any) => (
  <div className="bg-zinc-900/40 border border-white/5 rounded-3xl p-5 hover:bg-zinc-900/60 hover:border-white/10 transition-all duration-300 group">
    <div className="flex justify-between items-center mb-3">
      <i className={`fas ${icon} ${color} text-xs ${isPulse ? 'animate-[pulse_1s_infinite]' : 'opacity-80'}`}></i>
      <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">{label}</span>
    </div>
    <div className="text-2xl font-black text-white group-hover:scale-105 transition-transform origin-left">
      {value}<span className="text-[10px] text-zinc-500 font-bold uppercase ml-1">{unit}</span>
    </div>
  </div>
);

const GoalItem = ({ label, progress, color }: any) => (
  <div className="space-y-2.5">
    <div className="flex justify-between text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
      <span>{label}</span>
      <span className="text-zinc-400">{Math.floor(progress)}%</span>
    </div>
    <div className="h-1.5 bg-black/50 rounded-full overflow-hidden border border-white/5">
      <div className={`h-full ${color} rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(255,255,255,0.05)]`} style={{ width: `${progress}%` }}></div>
    </div>
  </div>
);

export default Dashboard;
