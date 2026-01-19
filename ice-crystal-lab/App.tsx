import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SnowflakeType, SnowflakeParams, SnowflakeConfig } from './types';
import { SnowflakeEngine } from './utils/snowflakeEngine';
import { Controls } from './components/Controls';
import { TutorialModal } from './components/TutorialModal';
import { Camera, Download, Undo, Redo, Sparkles, FolderOpen, Save, Trash2, Video } from 'lucide-react';

const DEFAULT_PARAMS: SnowflakeParams = {
  size: 200,
  branches: 6,
  complexity: 4,
  alpha: 0.8,
  saturation: 40,
  glow: 10,
  rotation: 0,
  branchAngle: 0,
};

const App: React.FC = () => {
  // State
  const [snowType, setSnowType] = useState<SnowflakeType>(SnowflakeType.DENDRITIC);
  const [params, setParams] = useState<SnowflakeParams>(DEFAULT_PARAMS);
  const [isControlsOpen, setIsControlsOpen] = useState(true);
  const [showTutorial, setShowTutorial] = useState(true);
  const [arMode, setArMode] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [savedFlakes, setSavedFlakes] = useState<SnowflakeConfig[]>([]);
  
  // History for Undo/Redo
  const [history, setHistory] = useState<{params: SnowflakeParams, type: SnowflakeType}[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<SnowflakeEngine | null>(null);
  const requestRef = useRef<number>();
  
  // Interaction Refs
  const pointersRef = useRef<Map<number, {x: number, y: number}>>(new Map());
  const gesturePathRef = useRef<{x: number, y: number}[]>([]);
  const isDraggingRef = useRef(false);

  // Initialize Engine
  useEffect(() => {
    engineRef.current = new SnowflakeEngine(snowType, params);
  }, []); // Run once on mount to setup, updates happen below

  // Update Engine when state changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.type = snowType;
      engineRef.current.params = params;
    }
  }, [snowType, params]);

  // Load saved from localstorage
  useEffect(() => {
    const saved = localStorage.getItem('ice-crystal-library');
    if (saved) {
      try {
        setSavedFlakes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load library");
      }
    }
    
    // Check if first visit
    const visited = localStorage.getItem('ice-crystal-visited');
    if (visited) setShowTutorial(false);
    else localStorage.setItem('ice-crystal-visited', 'true');
  }, []);

  // Main Render Loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !engineRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // If AR Mode, we rely on CSS transparency to show video behind, 
    // but we might want a light overlay
    if (!arMode) {
      // Create a radial gradient background for aesthetic depth
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width
      );
      gradient.addColorStop(0, 'rgba(12, 36, 97, 0)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Draw Snowflake
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    
    // Add subtle floating animation
    const time = Date.now() * 0.001;
    const floatY = Math.sin(time) * 10;
    
    engineRef.current.draw(ctx, cx, cy + floatY);

    requestRef.current = requestAnimationFrame(animate);
  }, [arMode]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Undo/Redo Logic
  const addToHistory = (newParams: SnowflakeParams, newType: SnowflakeType) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ params: { ...newParams }, type: newType });
    if (newHistory.length > 20) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleParamChange = (newParams: SnowflakeParams, skipHistory = false) => {
    setParams(newParams);
    if (!skipHistory) {
      // Debounce history addition ideally, but for now simple
      // We perform a "commit" on pointer up usually, but here we just set state
    }
  };

  // Gestures & Interaction Logic
  const handlePointerDown = (e: React.PointerEvent) => {
    canvasRef.current?.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    isDraggingRef.current = true;
    gesturePathRef.current = [{ x: e.clientX, y: e.clientY }];
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    
    const pointers = pointersRef.current;
    // Update current pointer
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    
    // Record path for gesture recognition
    gesturePathRef.current.push({ x: e.clientX, y: e.clientY });

    // Multi-touch logic
    if (pointers.size === 2) {
      // Pinch / Zoom / Rotate logic would go here
      // For simplicity in this implementation, we handle single touch rotation
      // and let the sliders handle complex params to ensure reliability 
      // without Hammer.js
    } else if (pointers.size === 1) {
      // Single finger drag = rotate
      const prev = gesturePathRef.current[gesturePathRef.current.length - 2];
      if (prev) {
        const dx = e.clientX - prev.x;
        const newRotation = params.rotation + dx * 0.01;
        setParams(p => ({ ...p, rotation: newRotation }));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    canvasRef.current?.releasePointerCapture(e.pointerId);
    pointersRef.current.delete(e.pointerId);
    isDraggingRef.current = false;

    if (pointersRef.current.size === 0) {
      recognizeGesture();
      addToHistory(params, snowType); // Commit state to history
    }
  };

  const recognizeGesture = () => {
    const path = gesturePathRef.current;
    if (path.length < 10) return; // Too short

    const start = path[0];
    const end = path[path.length - 1];
    
    // Calculate bounding box
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    path.forEach(p => {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    });

    const width = maxX - minX;
    const height = maxY - minY;
    const distStartEnd = Math.hypot(end.x - start.x, end.y - start.y);

    // Circle detection (Closed loop)
    if (distStartEnd < 50 && width > 50 && height > 50) {
        // Reset
        setParams(DEFAULT_PARAMS);
        return;
    }

    // 'V' Shape detection (Mid-point is lowest)
    // Simplified check: start high, mid low, end high
    const midIndex = Math.floor(path.length / 2);
    const mid = path[midIndex];
    if (start.y < mid.y && end.y < mid.y && (mid.y - start.y) > 50) {
       // Cycle Type
       const types = Object.values(SnowflakeType);
       const currentIndex = types.indexOf(snowType);
       const nextType = types[(currentIndex + 1) % types.length];
       setSnowType(nextType);
    }
  };

  // Actions
  const handleRandomize = () => {
    const types = Object.values(SnowflakeType);
    const randomType = types[Math.floor(Math.random() * types.length)];
    setSnowType(randomType);
    setParams({
      ...DEFAULT_PARAMS,
      size: 150 + Math.random() * 200,
      branches: 3 + Math.floor(Math.random() * 10),
      complexity: 2 + Math.floor(Math.random() * 6),
      saturation: Math.random() * 80,
      branchAngle: Math.random() * 6.28
    });
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `snowflake-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const toggleAR = async () => {
    if (!arMode) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setArMode(true);
      } catch (err) {
        alert("Camera access denied or unavailable.");
      }
    } else {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
      setArMode(false);
    }
  };

  const saveToLibrary = () => {
    const newConfig: SnowflakeConfig = {
      id: Date.now().toString(),
      name: `Crystal #${savedFlakes.length + 1}`,
      type: snowType,
      params: { ...params },
      timestamp: Date.now()
    };
    const updated = [newConfig, ...savedFlakes];
    setSavedFlakes(updated);
    localStorage.setItem('ice-crystal-library', JSON.stringify(updated));
  };

  const loadFromLibrary = (config: SnowflakeConfig) => {
    setSnowType(config.type);
    setParams(config.params);
    setLibraryOpen(false);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0c2461] text-white font-sans select-none">
      
      {/* Background Video for AR */}
      <video 
        ref={videoRef} 
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${arMode ? 'opacity-100' : 'opacity-0'}`}
        playsInline 
        muted
      />

      {/* Main Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="absolute inset-0 touch-none cursor-crosshair z-10"
      />

      {/* Top Toolbar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-30 pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
           <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-2 flex gap-2 shadow-lg">
              <button onClick={() => {
                if(historyIndex > 0) {
                   const prev = history[historyIndex - 1];
                   setParams(prev.params);
                   setSnowType(prev.type);
                   setHistoryIndex(historyIndex - 1);
                }
              }} className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-30" disabled={historyIndex <= 0}>
                <Undo size={20} className="text-blue-300" />
              </button>
              <button onClick={() => {
                 if(historyIndex < history.length - 1) {
                   const next = history[historyIndex + 1];
                   setParams(next.params);
                   setSnowType(next.type);
                   setHistoryIndex(historyIndex + 1);
                 }
              }} className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-30" disabled={historyIndex >= history.length - 1}>
                <Redo size={20} className="text-blue-300" />
              </button>
           </div>
        </div>

        <div className="flex gap-2 pointer-events-auto">
           <button onClick={handleRandomize} className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-blue-500/40 transition-all shadow-lg group">
              <Sparkles size={20} className="text-yellow-300 group-hover:rotate-12 transition-transform" />
           </button>
           <button onClick={toggleAR} className={`p-3 backdrop-blur-md border border-white/20 rounded-full transition-all shadow-lg ${arMode ? 'bg-red-500/40' : 'bg-white/10 hover:bg-blue-500/40'}`}>
              <Video size={20} className="text-white" />
           </button>
           <button onClick={() => setLibraryOpen(true)} className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-blue-500/40 transition-all shadow-lg">
              <FolderOpen size={20} className="text-blue-200" />
           </button>
           <button onClick={handleExport} className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-blue-500/40 transition-all shadow-lg">
              <Download size={20} className="text-blue-200" />
           </button>
        </div>
      </div>

      {/* Library Modal */}
      {libraryOpen && (
        <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md flex justify-end">
           <div className="w-full md:w-96 bg-[#0c2461] border-l border-white/10 h-full p-6 overflow-y-auto">
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-bold">Snowflake Library</h2>
               <button onClick={() => setLibraryOpen(false)} className="text-gray-400 hover:text-white">Close</button>
             </div>
             
             <button onClick={saveToLibrary} className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-xl mb-6 flex items-center justify-center gap-2">
               <Save size={18} /> Save Current Design
             </button>

             <div className="space-y-3">
               {savedFlakes.length === 0 && <p className="text-center text-gray-500 italic">No saved snowflakes yet.</p>}
               {savedFlakes.map((flake) => (
                 <div key={flake.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center hover:bg-white/10 transition-colors cursor-pointer" onClick={() => loadFromLibrary(flake)}>
                    <div>
                      <div className="font-semibold text-blue-200">{flake.name}</div>
                      <div className="text-xs text-gray-400">{flake.type} • {new Date(flake.timestamp).toLocaleDateString()}</div>
                    </div>
                    <button onClick={(e) => {
                      e.stopPropagation();
                      const updated = savedFlakes.filter(f => f.id !== flake.id);
                      setSavedFlakes(updated);
                      localStorage.setItem('ice-crystal-library', JSON.stringify(updated));
                    }} className="p-2 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400">
                      <Trash2 size={16} />
                    </button>
                 </div>
               ))}
             </div>
           </div>
        </div>
      )}

      {/* Controls */}
      <Controls 
        type={snowType}
        params={params}
        onChange={(p) => handleParamChange(p)}
        onTypeChange={(t) => {
           setSnowType(t);
           addToHistory(params, t);
        }}
        isOpen={isControlsOpen}
        toggleOpen={() => setIsControlsOpen(!isControlsOpen)}
      />

      {/* Tutorial */}
      {showTutorial && <TutorialModal onClose={() => setShowTutorial(false)} />}
      
    </div>
  );
};

export default App;