import React from 'react';
import { Terminal, Activity, Layers, Cpu, Database } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#050505] text-gray-300 font-sans selection:bg-blue-500/30">
      {/* Top Status Bar */}
      <header className="sticky top-0 z-50 h-14 bg-[#0a0a0b]/95 backdrop-blur-md border-b border-gray-800 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-fibo-accent font-bold tracking-tighter">
            <Layers className="w-6 h-6" />
            <span>FIBO <span className="text-gray-500">VFX AGENT</span></span>
          </div>
          <div className="h-4 w-px bg-gray-800 mx-2"></div>
          <span className="text-xs font-mono text-emerald-500 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            SYSTEM ONLINE
          </span>
          <span className="text-xs font-mono text-gray-600 border-l border-gray-800 pl-4">ID: 8d03a3e1b602493f933f96aab7133cb4</span>
          <span className="text-xs font-mono text-gray-500">v2.4.1-RC3 [GPU-0: A100-80GB]</span>
        </div>

        <nav className="flex items-center gap-6 text-sm font-medium text-gray-400">
          <button className="hover:text-white transition-colors flex items-center gap-2"><Terminal size={14}/> Script Ingest</button>
          <button className="hover:text-white transition-colors flex items-center gap-2 text-white"><Activity size={14}/> Pipeline View</button>
          <button className="hover:text-white transition-colors flex items-center gap-2"><Cpu size={14}/> Render Farm</button>
          <button className="hover:text-white transition-colors flex items-center gap-2"><Database size={14}/> Asset DB</button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
        {children}
      </main>
    </div>
  );
};