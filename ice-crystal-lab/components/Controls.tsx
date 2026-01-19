import React from 'react';
import { SnowflakeParams, SnowflakeType } from '../types';
import { Sliders, Activity, Copy, Sun, Eye, Droplet, Move, RotateCcw } from 'lucide-react';

interface ControlsProps {
  type: SnowflakeType;
  params: SnowflakeParams;
  onChange: (params: SnowflakeParams) => void;
  onTypeChange: (type: SnowflakeType) => void;
  isOpen: boolean;
  toggleOpen: () => void;
}

const ControlSlider = ({ label, icon: Icon, value, min, max, step, onChange }: any) => (
  <div className="mb-4">
    <div className="flex justify-between text-xs text-blue-200 mb-1">
      <span className="flex items-center gap-1"><Icon size={12} /> {label}</span>
      <span>{value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-blue-900/50 rounded-lg appearance-none cursor-pointer accent-blue-400 hover:accent-blue-300 transition-all"
    />
  </div>
);

export const Controls: React.FC<ControlsProps> = ({
  type,
  params,
  onChange,
  onTypeChange,
  isOpen,
  toggleOpen
}) => {
  const updateParam = (key: keyof SnowflakeParams, value: number) => {
    onChange({ ...params, [key]: value });
  };

  return (
    <div 
      className={`fixed right-0 top-0 h-full w-80 bg-slate-900/40 backdrop-blur-xl border-l border-white/10 transition-transform duration-300 ease-in-out z-20 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <button 
        onClick={toggleOpen}
        className="absolute -left-10 top-20 bg-blue-600/80 p-2 rounded-l-lg text-white shadow-lg backdrop-blur-md border-l border-t border-b border-white/20"
      >
        <Sliders size={20} />
      </button>

      <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
        <h2 className="text-xl font-bold text-white mb-6 font-mono tracking-wider flex items-center gap-2">
          <Droplet className="text-blue-400 fill-current" /> Crystal Lab
        </h2>

        {/* Type Selector */}
        <div className="mb-8">
          <label className="text-xs font-semibold text-blue-300 uppercase tracking-widest mb-3 block">Algorithm</label>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(SnowflakeType).map((t) => (
              <button
                key={t}
                onClick={() => onTypeChange(t)}
                className={`text-xs p-2 rounded-md transition-all border ${
                  type === t 
                    ? 'bg-blue-500/30 border-blue-400 text-white shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
                    : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Parameters */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-blue-300 uppercase tracking-widest mb-3 block">Properties</label>
          
          <ControlSlider 
            label="Size (px)" 
            icon={Move} 
            value={params.size} 
            min={50} max={400} step={10} 
            onChange={(v: number) => updateParam('size', v)} 
          />
          
          <ControlSlider 
            label="Branches" 
            icon={Copy} 
            value={params.branches} 
            min={3} max={16} step={1} 
            onChange={(v: number) => updateParam('branches', v)} 
          />

          <ControlSlider 
            label="Complexity" 
            icon={Activity} 
            value={params.complexity} 
            min={1} max={8} step={1} 
            onChange={(v: number) => updateParam('complexity', v)} 
          />

          <ControlSlider 
            label="Glow" 
            icon={Sun} 
            value={params.glow} 
            min={0} max={30} step={1} 
            onChange={(v: number) => updateParam('glow', v)} 
          />

          <ControlSlider 
            label="Opacity" 
            icon={Eye} 
            value={params.alpha} 
            min={0.1} max={1} step={0.05} 
            onChange={(v: number) => updateParam('alpha', v)} 
          />

           <ControlSlider 
            label="Saturation" 
            icon={Droplet} 
            value={params.saturation} 
            min={0} max={100} step={1} 
            onChange={(v: number) => updateParam('saturation', v)} 
          />

          <ControlSlider 
            label="Angle/Seed" 
            icon={RotateCcw} 
            value={params.branchAngle} 
            min={0} max={6.28} step={0.1} 
            onChange={(v: number) => updateParam('branchAngle', v)} 
          />
        </div>
      </div>
    </div>
  );
};