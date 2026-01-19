import React from 'react';
import { X, Fingerprint, MousePointer2 } from 'lucide-react';

interface TutorialProps {
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#0c2461] border border-blue-500/30 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-blue-300 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold text-white mb-2">Welcome to Ice Crystal Lab</h2>
        <p className="text-blue-200 mb-6 text-sm">Design unique procedural snowflakes using advanced algorithms and gestures.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white/5 p-4 rounded-xl border border-white/10">
            <h3 className="flex items-center gap-2 text-blue-400 font-semibold mb-3">
              <Fingerprint size={18} /> Touch Gestures
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex justify-between"><span>Drag 1 finger</span> <span className="text-white opacity-60">Rotate</span></li>
              <li className="flex justify-between"><span>Pinch 2 fingers</span> <span className="text-white opacity-60">Scale</span></li>
              <li className="flex justify-between"><span>Rotate 3 fingers</span> <span className="text-white opacity-60">Angle</span></li>
              <li className="flex justify-between"><span>Draw 'O'</span> <span className="text-white opacity-60">Reset</span></li>
              <li className="flex justify-between"><span>Draw 'V'</span> <span className="text-white opacity-60">Next Type</span></li>
            </ul>
          </div>

          <div className="bg-white/5 p-4 rounded-xl border border-white/10">
            <h3 className="flex items-center gap-2 text-blue-400 font-semibold mb-3">
              <MousePointer2 size={18} /> Mouse
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex justify-between"><span>Left Drag</span> <span className="text-white opacity-60">Rotate</span></li>
              <li className="flex justify-between"><span>Wheel</span> <span className="text-white opacity-60">Zoom</span></li>
              <li className="flex justify-between"><span>Right Click</span> <span className="text-white opacity-60">Menu</span></li>
              <li className="flex justify-between"><span>Drag + Shift</span> <span className="text-white opacity-60">Add Branch</span></li>
            </ul>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold py-3 rounded-xl transition-all shadow-[0_4px_20px_rgba(37,99,235,0.3)]"
        >
          Start Creating
        </button>
      </div>
    </div>
  );
};