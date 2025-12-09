import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { MetricsDisplay } from './components/RadarChart';
import { ShotEditor } from './components/ShotEditor';
import { parseScriptToShots, generateShotImage } from './services/mockFiboService';
import { GeneratedShot, ShotStatus, PipelineMetrics } from './types';
import { FileText, Loader, PlayCircle, Settings, AlertCircle, Plus } from 'lucide-react';

const INITIAL_SCRIPT = `EXT. NEON STREETS - NIGHT

Rain slicks the pavement. Neon reflections distort in puddles.
KARA (30s, cyberpunk courier) sprints around a corner, breath visible in the cold air.

She clutches a DATA DRIVE. 
Behind her, a DRONE ENFORCER scans the alley with a piercing red laser.`;

const App: React.FC = () => {
  const [script, setScript] = useState(INITIAL_SCRIPT);
  const [shots, setShots] = useState<GeneratedShot[]>([]);
  const [selectedShotId, setSelectedShotId] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [metrics, setMetrics] = useState<PipelineMetrics>({
    consistency_score: 0.88,
    gpu_utilization: 45,
    throughput_fps: 24,
    vram_peak: 32.4,
    semantic_accuracy: 0.92
  });

  const handleParse = async () => {
    setIsParsing(true);
    setShots([]);
    try {
      const parsedShots = await parseScriptToShots(script);
      setShots(parsedShots);
      if (parsedShots.length > 0) {
        setSelectedShotId(parsedShots[0].id);
      }
      // Update metrics simulated
      setMetrics(prev => ({ ...prev, gpu_utilization: 85, vram_peak: 64.2 }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsParsing(false);
    }
  };

  const updateShot = (updatedShot: GeneratedShot) => {
    setShots(prev => prev.map(s => s.id === updatedShot.id ? updatedShot : s));
  };

  const regenerateShot = async (shotId: string) => {
    const shot = shots.find(s => s.id === shotId);
    if (!shot) return;

    // Set generating status
    const tempShot = { ...shot, status: ShotStatus.GENERATING };
    updateShot(tempShot);

    // Call service
    const url = await generateShotImage(tempShot);
    
    // Update result
    updateShot({
      ...tempShot,
      status: ShotStatus.DONE,
      preview_url: url
    });
    
    // Randomize metrics slightly
    setMetrics(prev => ({
        ...prev,
        consistency_score: Math.min(1, prev.consistency_score + 0.01),
        gpu_utilization: Math.random() * 20 + 70
    }));
  };

  const regenerateAll = async () => {
      for(const shot of shots) {
          await regenerateShot(shot.id);
      }
  };

  const selectedShot = shots.find(s => s.id === selectedShotId);

  return (
    <Layout>
      {/* Left Sidebar: Script & Shot List */}
      <div className="w-[400px] flex flex-col bg-[#0a0a0b] border-r border-gray-800">
        
        {/* Script Input Section */}
        <div className="flex-1 flex flex-col min-h-[40%] border-b border-gray-800">
            <div className="p-3 border-b border-gray-800 flex justify-between items-center bg-[#0e0e10]">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <FileText size={14} className="text-fibo-accent" /> Source Script
                </h2>
                <button 
                    onClick={handleParse}
                    disabled={isParsing}
                    className="text-[10px] bg-fibo-accent/10 text-fibo-accent border border-fibo-accent/20 hover:bg-fibo-accent/20 px-2 py-1 rounded-sm uppercase tracking-wide disabled:opacity-50 transition-all"
                >
                    {isParsing ? 'Processing...' : 'Parse to JSON'}
                </button>
            </div>
            <textarea 
                className="flex-1 bg-transparent p-4 text-xs font-mono text-gray-400 focus:outline-none resize-none leading-relaxed"
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Paste screenplay here..."
            />
        </div>

        {/* Shot List Section */}
        <div className="flex-1 flex flex-col bg-[#050505]">
            <div className="p-3 border-b border-gray-800 flex justify-between items-center bg-[#0e0e10]">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Settings size={14} className="text-fibo-accent" /> Shot Queue
                </h2>
                <div className="flex gap-2">
                    <button onClick={regenerateAll} className="p-1 hover:text-white text-gray-500"><PlayCircle size={14} /></button>
                    <button className="p-1 hover:text-white text-gray-500"><Plus size={14} /></button>
                </div>
            </div>
            
            <div className="overflow-y-auto flex-1 p-2 space-y-2">
                {isParsing && (
                    <div className="flex flex-col items-center justify-center h-20 text-fibo-accent gap-2">
                        <Loader className="animate-spin" size={20} />
                        <span className="text-[10px] font-mono">AGENTS ANALYZING SCENE TOPOLOGY...</span>
                    </div>
                )}
                
                {!isParsing && shots.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-2 p-8 text-center">
                        <AlertCircle size={24} />
                        <span className="text-xs">No shots queued. Parse a script to begin the pipeline.</span>
                    </div>
                )}

                {shots.map((shot) => (
                    <div 
                        key={shot.id}
                        onClick={() => setSelectedShotId(shot.id)}
                        className={`group p-3 rounded-sm border cursor-pointer transition-all ${
                            selectedShotId === shot.id 
                            ? 'bg-blue-900/10 border-blue-500/50' 
                            : 'bg-[#0a0a0b] border-gray-800 hover:border-gray-700'
                        }`}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-bold text-gray-500 font-mono">#{shot.id.slice(-4)}</span>
                            <span className={`text-[10px] font-bold px-1 rounded ${
                                shot.status === ShotStatus.DONE ? 'bg-emerald-500/10 text-emerald-500' :
                                shot.status === ShotStatus.GENERATING ? 'bg-blue-500/10 text-blue-500' :
                                'bg-gray-800 text-gray-500'
                            }`}>
                                {shot.status}
                            </span>
                        </div>
                        <p className="text-xs text-gray-300 line-clamp-2 font-medium mb-2">{shot.visual_description}</p>
                        <div className="flex gap-2 text-[10px] text-gray-500 font-mono">
                            <span>{shot.camera.focal_length_mm}mm</span>
                            <span>•</span>
                            <span>f/{shot.camera.aperture_fstop}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Main Editor */}
      <div className="flex-1 flex flex-col min-w-0">
         {selectedShot ? (
             <ShotEditor 
                shot={selectedShot} 
                onUpdate={updateShot} 
                onRegenerate={() => regenerateShot(selectedShot.id)}
             />
         ) : (
             <div className="flex-1 flex items-center justify-center flex-col text-gray-600 gap-4 bg-[#0c0c0e]">
                 <div className="w-16 h-16 border-2 border-dashed border-gray-700 rounded-full flex items-center justify-center">
                    <PlayCircle size={32} />
                 </div>
                 <p className="font-mono text-sm">SELECT A SHOT TO CONFIGURE PARAMETERS</p>
             </div>
         )}
      </div>

      {/* Right Telemetry Sidebar */}
      <div className="w-[300px] bg-[#0a0a0b] border-l border-gray-800 p-4 flex flex-col gap-4">
        <MetricsDisplay metrics={metrics} />
        
        <div className="flex-1 bg-[#050505] border border-gray-800 rounded-sm p-4 font-mono text-[10px] overflow-hidden flex flex-col">
             <h3 className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-2 border-b border-gray-800 pb-2">Console Log</h3>
             <div className="flex-1 overflow-y-auto space-y-1 text-gray-400 font-mono">
                 <div className="text-emerald-500">[SYSTEM] Agent initialized.</div>
                 <div className="text-gray-500">[AUTH] Session: 8d03a3e1b602493f933f96aab7133cb4</div>
                 <div className="text-blue-400">[GPU] A100 detected. CUDA 12.1.</div>
                 <div>[FIBO] Model loaded: FIBO-VLM-4B-Pro.</div>
                 {isParsing && <div className="text-yellow-500">[NLP] Tokenizing script input...</div>}
                 {shots.map(s => {
                     if(s.status === ShotStatus.DONE) return <div key={s.id} className="text-emerald-400">[RENDER] {s.id} complete ({Math.random().toFixed(2)}s)</div>
                     if(s.status === ShotStatus.GENERATING) return <div key={s.id} className="text-blue-300">[RENDER] Processing {s.id}...</div>
                     return null
                 })}
             </div>
        </div>
      </div>

    </Layout>
  );
};

export default App;