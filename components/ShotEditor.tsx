import React, { useState, useEffect } from 'react';
import { GeneratedShot, ShotStatus } from '../types';
import { Play, RotateCcw, Download, Code, Aperture, Sun, Film, AlertTriangle, CheckCircle, ZoomIn, Timer, Zap } from 'lucide-react';
import { exportToNuke } from '../services/mockFiboService';

interface ShotEditorProps {
  shot: GeneratedShot;
  onUpdate: (updatedShot: GeneratedShot) => void;
  onRegenerate: () => void;
}

export const ShotEditor: React.FC<ShotEditorProps> = ({ shot, onUpdate, onRegenerate }) => {
  const [jsonText, setJsonText] = useState(JSON.stringify(shot, null, 2));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setJsonText(JSON.stringify(shot, null, 2));
  }, [shot]);

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setJsonText(newVal);
    try {
      const parsed = JSON.parse(newVal);
      setError(null);
      // In a real app we'd debounce this update
      onUpdate({ ...parsed, status: ShotStatus.IDLE }); // Reset status on edit to force regen
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const downloadNukeScript = () => {
    const content = exportToNuke([shot]);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shot_${shot.id}_comp.nk`;
    a.click();
  };

  return (
    <div className="grid grid-cols-12 h-full bg-[#0c0c0e]">
      {/* Center: Viewport */}
      <div className="col-span-7 relative flex flex-col border-r border-gray-800">
        <div className="flex-1 flex items-center justify-center bg-black relative overflow-hidden group">
          {shot.preview_url ? (
            <img 
              src={shot.preview_url} 
              alt={shot.visual_description} 
              className={`max-w-full max-h-full object-contain ${shot.status === ShotStatus.GENERATING ? 'opacity-50 blur-sm scale-105 transition-all duration-1000' : 'scale-100'}`}
            />
          ) : (
            <div className="text-gray-600 font-mono text-sm flex flex-col items-center">
              <Film className="w-12 h-12 mb-4 opacity-20" />
              <span>NO RENDER CACHED</span>
            </div>
          )}
          
          {/* HUD Overlay */}
          <div className="absolute top-4 left-4 font-mono text-[10px] text-white/50 space-y-1 pointer-events-none">
            <p className="flex items-center gap-2"><ZoomIn size={10} /> CAM: {shot.camera.focal_length_mm}mm T/{shot.camera.aperture_fstop}</p>
            <p className="flex items-center gap-2"><Zap size={10} /> ISO: {shot.camera.iso}</p>
            <p className="flex items-center gap-2"><Timer size={10} /> SHUTTER: {shot.camera.shutter_angle}°</p>
          </div>

          <div className="absolute bottom-4 right-4 font-mono text-[10px] text-fibo-accent">
             {shot.status === ShotStatus.GENERATING ? 'RENDERING...' : 'BUFFER: 16-BIT FLOAT (HALF)'}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="h-16 bg-[#0a0a0b] border-t border-gray-800 flex items-center justify-between px-6">
            <div className="flex items-center gap-4">
                <button 
                  onClick={onRegenerate}
                  disabled={shot.status === ShotStatus.GENERATING}
                  className="bg-fibo-accent hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-1 px-4 rounded-sm text-xs uppercase tracking-wider flex items-center gap-2"
                >
                    {shot.status === ShotStatus.GENERATING ? (
                        <RotateCcw className="animate-spin" size={14} />
                    ) : (
                        <Play size={14} fill="currentColor" />
                    )}
                    Render Frame
                </button>
                <div className="h-6 w-px bg-gray-800"></div>
                <div className="text-xs text-gray-400 font-mono">
                    <span className="text-gray-600">SEED:</span> {shot.continuity_seed}
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <button 
                  onClick={downloadNukeScript}
                  className="text-gray-400 hover:text-white p-2 rounded-sm border border-transparent hover:border-gray-700 transition-all text-xs font-mono flex items-center gap-2"
                >
                    <Download size={14} />
                    .NK
                </button>
                <button className="text-gray-400 hover:text-white p-2 rounded-sm border border-transparent hover:border-gray-700 transition-all text-xs font-mono flex items-center gap-2">
                    <Download size={14} />
                    .EXR
                </button>
            </div>
        </div>
      </div>

      {/* Right: Parameter Editor */}
      <div className="col-span-5 bg-[#080809] flex flex-col h-full border-l border-gray-800">
        <div className="h-10 border-b border-gray-800 flex items-center px-4 bg-[#0a0a0b]">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Code size={12}/> Shot Manifest (JSON)
            </h3>
            {error && <span className="ml-auto text-xs text-red-500 font-mono flex items-center gap-1"><AlertTriangle size={10}/> INVALID SYNTAX</span>}
            {!error && <span className="ml-auto text-xs text-emerald-500 font-mono flex items-center gap-1"><CheckCircle size={10}/> VALID</span>}
        </div>
        
        <div className="flex-1 overflow-hidden relative">
            <textarea 
                className={`w-full h-full bg-[#050505] text-xs font-mono p-4 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50 ${error ? 'text-red-300' : 'text-green-50/80'}`}
                value={jsonText}
                onChange={handleJsonChange}
                spellCheck={false}
            />
        </div>

        {/* Quick Controls */}
        <div className="h-1/2 border-t border-gray-800 bg-[#0a0a0b] p-4 overflow-y-auto">
            <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-4 sticky top-0 bg-[#0a0a0b] pb-2 z-10">Camera & Light Overrides</h4>
            
            <div className="space-y-5">
                {/* Focal Length */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400 flex items-center gap-2"><ZoomIn size={12}/> Focal Length (mm)</label>
                        <span className="text-xs font-mono text-blue-400">{shot.camera.focal_length_mm}</span>
                    </div>
                    <input 
                        type="range" 
                        min="8" 
                        max="200" 
                        step="1"
                        value={shot.camera.focal_length_mm}
                        onChange={(e) => onUpdate({...shot, camera: {...shot.camera, focal_length_mm: parseInt(e.target.value)}, status: ShotStatus.IDLE})}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                    />
                </div>

                {/* Aperture */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400 flex items-center gap-2"><Aperture size={12}/> Aperture (T-stop)</label>
                        <span className="text-xs font-mono text-blue-400">{shot.camera.aperture_fstop}</span>
                    </div>
                    <input 
                        type="range" 
                        min="1.0" 
                        max="22" 
                        step="0.1"
                        value={shot.camera.aperture_fstop}
                        onChange={(e) => onUpdate({...shot, camera: {...shot.camera, aperture_fstop: parseFloat(e.target.value)}, status: ShotStatus.IDLE})}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                    />
                </div>

                {/* Shutter Angle */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400 flex items-center gap-2"><Timer size={12}/> Shutter Angle (°)</label>
                        <span className="text-xs font-mono text-blue-400">{shot.camera.shutter_angle}°</span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="360" 
                        step="1"
                        value={shot.camera.shutter_angle}
                        onChange={(e) => onUpdate({...shot, camera: {...shot.camera, shutter_angle: parseFloat(e.target.value)}, status: ShotStatus.IDLE})}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                    />
                </div>

                {/* ISO */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400 flex items-center gap-2"><Zap size={12}/> ISO</label>
                        <span className="text-xs font-mono text-blue-400">{shot.camera.iso}</span>
                    </div>
                    <input 
                        type="range" 
                        min="100" 
                        max="6400" 
                        step="100"
                        value={shot.camera.iso}
                        onChange={(e) => onUpdate({...shot, camera: {...shot.camera, iso: parseInt(e.target.value)}, status: ShotStatus.IDLE})}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                    />
                </div>

                {/* Lighting */}
                <div className="pt-4 border-t border-gray-800">
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400 flex items-center gap-2"><Sun size={12}/> Key Light Intensity</label>
                        <span className="text-xs font-mono text-amber-400">{shot.lighting.key_light_intensity.toFixed(2)}</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="5" 
                        step="0.1"
                        value={shot.lighting.key_light_intensity}
                        onChange={(e) => onUpdate({...shot, lighting: {...shot.lighting, key_light_intensity: parseFloat(e.target.value)}, status: ShotStatus.IDLE})}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-amber-500 [&::-webkit-slider-thumb]:rounded-full"
                    />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};