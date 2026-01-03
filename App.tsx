
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CivilizationState, FactorType, SimulationResult, SystemEvent } from './types';
import { INITIAL_STATE, FACTOR_METADATA } from './constants';
import ControlPanel from './components/ControlPanel';
import SimulationChart from './components/SimulationChart';
import ChatInterface from './components/ChatInterface';
import { 
  generateResilienceReport, 
  getAutonomousInsight, 
  getAutonomousVoice,
  getAutonomousIntervention
} from './services/geminiService';

// Audio decoding utilities as per guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const App: React.FC = () => {
  const [state, setState] = useState<CivilizationState>(INITIAL_STATE);
  const [year, setYear] = useState(2024);
  const [history, setHistory] = useState<SimulationResult[]>([]);
  const [events, setEvents] = useState<SystemEvent[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [resilienceStrategies, setResilienceStrategies] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const tickCountRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Stabilized Evolution Logic: Balanced feedback loops to prevent runaway collapse
  const evolveState = (current: CivilizationState): CivilizationState => {
    const newState = { ...current };
    const noise = () => (Math.random() - 0.5) * 0.2; // Reduced noise for stability
    const damping = 0.98; // Dampens drastic changes to prevent "flying to pieces"

    // 1. Innovation is driven by Stability and Innovation itself, but limited by Resource Management
    const innovationTarget = (current.politicalStability * 0.4 + current.innovation * 0.6);
    const innovationDelta = (innovationTarget - current.innovation) * 0.05 + noise();
    newState.innovation = Math.min(100, Math.max(0, current.innovation + innovationDelta));

    // 2. Inequality grows if Social Cohesion is low, countered by Resource Management
    const inequalityTarget = (100 - current.socialCohesion) * 0.7 + (100 - current.resourceManagement) * 0.3;
    const inequalityDelta = (inequalityTarget - current.inequality) * 0.04 + noise();
    newState.inequality = Math.min(100, Math.max(0, current.inequality + inequalityDelta));

    // 3. Environmental Impact follows Innovation but is mitigated by Resource Management
    const envTarget = (current.innovation * 0.8) - (current.resourceManagement * 0.5);
    const envDelta = (envTarget - current.environmentalImpact) * 0.03 + noise();
    newState.environmentalImpact = Math.min(100, Math.max(0, current.environmentalImpact + envDelta));

    // 4. Social Cohesion is damaged by Inequality and Environmental stress
    const cohesionTarget = 100 - (current.inequality * 0.5 + current.environmentalImpact * 0.2);
    const cohesionDelta = (cohesionTarget - current.socialCohesion) * 0.05 + noise();
    newState.socialCohesion = Math.min(100, Math.max(0, current.socialCohesion + cohesionDelta));

    // 5. Political Stability follows Cohesion and Resource Management
    const stabilityTarget = (current.socialCohesion * 0.6 + current.resourceManagement * 0.4);
    const stabilityDelta = (stabilityTarget - current.politicalStability) * 0.06 + noise();
    newState.politicalStability = Math.min(100, Math.max(0, current.politicalStability + stabilityDelta));

    return newState;
  };

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const playVoice = async (text: string) => {
    try {
      initAudio();
      const ctx = audioContextRef.current!;
      const base64Audio = await getAutonomousVoice(text);
      if (base64Audio) {
        const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
      }
    } catch (e) {
      console.error("Voice synthesis failed", e);
    }
  };

  const handleAutonomousUpdate = async (currentState: CivilizationState, currentYear: number) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const insight = await getAutonomousInsight(currentState, currentYear);
      const newEvent: SystemEvent = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        type: 'info',
        message: insight || "System health check passed.",
        year: currentYear
      };
      setEvents(prev => [newEvent, ...prev.slice(0, 24)]);
      playVoice(insight || "Optimization ongoing.");
    } catch (e) {
      console.error("Autonomous update failed", e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleIntervention = async (currentState: CivilizationState, currentYear: number) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const intervention = await getAutonomousIntervention(currentState);
      const { factor, adjustment, reason } = intervention;
      
      setState(prev => ({
        ...prev,
        [factor as FactorType]: Math.min(100, Math.max(0, prev[factor as FactorType] + adjustment))
      }));

      const newEvent: SystemEvent = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        type: 'warning',
        message: `ENGINE OVERRIDE: ${reason}`,
        year: currentYear
      };
      setEvents(prev => [newEvent, ...prev.slice(0, 24)]);
      playVoice(`Intervention protocol engaged. ${reason}`);
    } catch (e) {
      console.error("Intervention failed", e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Main Simulation Loop - Robust setInterval pattern
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setYear(y => {
        const nextYear = y + 1;
        tickCountRef.current += 1;

        setState(prev => {
          const next = evolveState(prev);
          
          // Add to history
          const result: SimulationResult = {
            year: nextYear,
            stability: parseFloat(next.politicalStability.toFixed(2)),
            resilience: parseFloat(((next.socialCohesion + next.resourceManagement) / 2).toFixed(2)),
            population: 8 + (tickCountRef.current * 0.01)
          };
          
          setHistory(h => [...h.slice(-100), result]);

          // Trigger periodic AI tasks based on the ref count and current data
          if (tickCountRef.current % 15 === 0) {
            handleAutonomousUpdate(next, nextYear);
          }
          if (next.politicalStability < 35 || next.environmentalImpact > 85 || tickCountRef.current % 45 === 0) {
            handleIntervention(next, nextYear);
          }
          if (tickCountRef.current % 30 === 0) {
            generateResilienceReport(next).then(setResilienceStrategies);
          }

          return next;
        });

        return nextYear;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPaused]); // Only depend on isPaused to prevent interval clearing on every state update

  const handleFactorChange = (factor: FactorType, value: number) => {
    setState(prev => ({ ...prev, [factor]: value }));
  };

  const health = useMemo(() => {
    const positive = (state.innovation + state.socialCohesion + state.politicalStability) / 3;
    const negative = (state.inequality + state.environmentalImpact) / 2;
    return Math.max(0, Math.min(100, positive - (negative * 0.35)));
  }, [state]);

  const togglePause = () => {
    initAudio(); // Resume audio context on user interaction
    setIsPaused(!isPaused);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-hidden bg-[#020617] text-slate-200">
      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-80 glass border-r border-white/10 transition-transform lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-10">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <i className="fa-solid fa-microchip text-white text-xl"></i>
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#020617] animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">Aethelgard</h1>
              <p className="text-[9px] text-indigo-400 uppercase tracking-[0.2em] font-black">Autonomous Sovereign Engine</p>
            </div>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col gap-4">
            <div className="px-3 py-4 rounded-2xl bg-white/5 border border-white/10">
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Events</h3>
                  <div className="flex gap-1">
                    <div className={`w-1 h-1 rounded-full ${isProcessing ? 'bg-amber-500 animate-ping' : 'bg-slate-700'}`}></div>
                  </div>
               </div>
               <div className="space-y-3 max-h-[450px] overflow-y-auto custom-scrollbar pr-2">
                {events.map(event => (
                  <div key={event.id} className={`text-[11px] p-3 rounded-xl border transition-all ${
                    event.type === 'warning' ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' : 'bg-slate-800/40 border-slate-700 text-slate-300'
                  }`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-indigo-400 mono font-bold">ERA {event.year}</span>
                      {event.type === 'warning' ? <i className="fa-solid fa-bolt text-rose-500"></i> : <i className="fa-solid fa-check text-indigo-500"></i>}
                    </div>
                    <p className="leading-relaxed opacity-90">{event.message}</p>
                  </div>
                ))}
                {events.length === 0 && <p className="text-[10px] text-slate-600 italic text-center py-10">Initializing autonomous loop...</p>}
               </div>
            </div>

            <div className="glass p-4 rounded-2xl border border-white/5">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Integrity Metrics</h3>
              <div className="space-y-4">
                 <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span>BIOSPHERIC STRESS</span>
                      <span className="mono">{state.environmentalImpact.toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-lime-500 transition-all duration-500 shadow-[0_0_8px_rgba(132,204,22,0.3)]" style={{ width: `${state.environmentalImpact}%` }}></div>
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span>SOCIAL FRACTURE</span>
                      <span className="mono">{state.inequality.toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 transition-all duration-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]" style={{ width: `${state.inequality}%` }}></div>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
            <button 
              onClick={togglePause}
              className={`w-full py-3 rounded-2xl flex items-center justify-center gap-3 font-black text-xs transition-all uppercase tracking-widest ${
                isPaused ? 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-slate-800 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              <i className={`fa-solid ${isPaused ? 'fa-play' : 'fa-pause'}`}></i>
              {isPaused ? 'Engage Core' : 'Cease Operation'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto custom-scrollbar relative flex flex-col">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 flex-1 w-full pb-20">
          
          {/* Header Dashboard Info */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-md text-[9px] font-black uppercase tracking-widest border border-indigo-500/30">Auto-Pilot Active</span>
                 <span className="text-[10px] text-slate-500 mono">STABILIZATION_PROTOCOL_ON</span>
              </div>
              <h2 className="text-4xl font-black text-white flex items-center gap-4">
                ERA <span className="mono text-indigo-500 underline decoration-indigo-500/30 underline-offset-8">{year}</span>
                {!isPaused && <div className="flex gap-1 h-3 items-end pb-1">
                  <div className="w-1 bg-indigo-500 animate-[bounce_1s_infinite]"></div>
                  <div className="w-1 bg-indigo-400 animate-[bounce_1.2s_infinite]"></div>
                  <div className="w-1 bg-indigo-300 animate-[bounce_0.8s_infinite]"></div>
                </div>}
              </h2>
            </div>
            
            <div className="flex gap-4">
               <div className="glass px-6 py-4 rounded-3xl border border-white/5 flex flex-col items-center min-w-[140px]">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter mb-1">Composite Health</span>
                  <span className={`text-3xl font-black mono transition-colors duration-500 ${health > 60 ? 'text-emerald-400' : health > 35 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {health.toFixed(1)}%
                  </span>
               </div>
               <div className="glass px-6 py-4 rounded-3xl border border-white/5 flex flex-col items-center min-w-[140px]">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter mb-1">Stability Factor</span>
                  <span className="text-3xl font-black mono text-indigo-400">
                    {state.politicalStability.toFixed(1)}%
                  </span>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <div className="xl:col-span-8 space-y-8">
              <div className="relative">
                {isProcessing && (
                  <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[4px] z-20 flex items-center justify-center rounded-2xl border border-indigo-500/30 transition-all duration-300">
                    <div className="flex flex-col items-center gap-4">
                      <div className="relative">
                        <i className="fa-solid fa-brain fa-beat text-4xl text-indigo-500"></i>
                        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20"></div>
                      </div>
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] animate-pulse">Consulting Oracle...</span>
                    </div>
                  </div>
                )}
                <SimulationChart state={state} history={history} year={year} />
              </div>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                    <i className="fa-solid fa-fingerprint text-indigo-500"></i> Intervention Matrix
                  </h2>
                  <div className="h-px flex-1 mx-4 bg-slate-800"></div>
                  <span className="text-[9px] text-slate-500 italic font-medium">Manual Overrides Permitted</span>
                </div>
                <ControlPanel state={state} onChange={handleFactorChange} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="glass p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                    <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 transition-opacity">
                      <i className="fa-solid fa-shield-halved text-9xl"></i>
                    </div>
                    <h3 className="text-xs font-black text-slate-500 uppercase mb-6 flex items-center gap-3 tracking-[0.2em]">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                      Resilience Directives
                    </h3>
                    <div className="space-y-4">
                      {resilienceStrategies.length > 0 ? resilienceStrategies.map((s, i) => (
                        <div key={i} className="flex gap-4 text-sm text-slate-300 items-start group/item">
                          <span className="mt-1 flex-shrink-0 w-5 h-5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-[10px] font-bold text-emerald-400 group-hover/item:bg-emerald-500 group-hover/item:text-black transition-all">
                            {i+1}
                          </span>
                          <span className="leading-tight">{s}</span>
                        </div>
                      )) : (
                        <div className="space-y-4">
                          <div className="h-4 w-full bg-slate-800 animate-pulse rounded"></div>
                          <div className="h-4 w-3/4 bg-slate-800 animate-pulse rounded"></div>
                        </div>
                      )}
                    </div>
                 </div>

                 <div className="glass p-8 rounded-[2rem] border border-white/5 bg-gradient-to-tr from-indigo-500/5 to-transparent flex flex-col">
                    <h3 className="text-xs font-black text-slate-500 uppercase mb-6 flex items-center gap-3 tracking-[0.2em]">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                      Equilibrium Delta
                    </h3>
                    <div className="flex-1 grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-center">
                          <p className="text-[9px] font-black text-slate-500 uppercase mb-1 tracking-wider">Social Tension</p>
                          <p className={`text-2xl mono font-bold ${state.inequality > state.socialCohesion ? 'text-rose-400' : 'text-blue-400'}`}>
                            {(state.inequality / (state.socialCohesion || 1)).toFixed(2)}
                          </p>
                       </div>
                       <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-center">
                          <p className="text-[9px] font-black text-slate-500 uppercase mb-1 tracking-wider">Innovation Yield</p>
                          <p className="text-2xl mono font-bold text-indigo-400">
                            {(state.innovation * (state.politicalStability / 100)).toFixed(1)}%
                          </p>
                       </div>
                       <div className="col-span-2 p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-center">
                          <p className="text-[9px] font-black text-slate-500 uppercase mb-2 tracking-wider">Resilience Score</p>
                          <div className="flex items-center gap-4">
                            <p className="text-3xl mono font-bold text-emerald-400">
                              {((state.socialCohesion + state.resourceManagement) / 2).toFixed(1)}
                            </p>
                            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
                                style={{ width: `${(state.socialCohesion + state.resourceManagement) / 2}%` }}
                              ></div>
                            </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            </div>

            <div className="xl:col-span-4 h-full">
              <div className="sticky top-8 space-y-8">
                <ChatInterface state={state} />
                
                <div className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <i className="fa-solid fa-clock-rotate-left text-6xl"></i>
                  </div>
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Historical Warnings</h4>
                  <div className="space-y-4">
                    <div className="text-[11px] leading-relaxed text-slate-400 flex gap-3 border-l-2 border-amber-500/30 pl-3">
                       <i className="fa-solid fa-triangle-exclamation text-amber-500 mt-1"></i>
                       <span>Extreme inequality detected. High correlation with late-stage Imperial decay patterns in terrestrial history.</span>
                    </div>
                    <div className="text-[11px] leading-relaxed text-slate-400 flex gap-3 border-l-2 border-indigo-500/30 pl-3">
                       <i className="fa-solid fa-circle-info text-indigo-500 mt-1"></i>
                       <span>Resilience Buffer is within optimal range. System is currently absorbing environmental shocks efficiently.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live System Log Ticker */}
        <div className="h-10 border-t border-white/10 bg-black/90 backdrop-blur-xl flex items-center overflow-hidden z-30 sticky bottom-0">
          <div className="flex-shrink-0 px-4 h-full flex items-center bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest italic skew-x-[-20deg] -ml-2 pr-6">
            <span className="skew-x-[20deg]">Engine_V3.5_Live</span>
          </div>
          <div className="flex-1 h-full flex items-center overflow-hidden">
            <div className="flex items-center gap-12 animate-[scroll_50s_linear_infinite] whitespace-nowrap px-8">
              {events.length > 0 ? [...events, ...events].map((e, idx) => (
                <div key={idx} className="flex items-center gap-3 text-[10px] mono text-slate-400">
                  <span className="text-indigo-400 font-bold">[{e.year}]</span>
                  <span className="uppercase tracking-tight">{e.message}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                </div>
              )) : (
                <span className="text-[10px] mono text-slate-600 uppercase tracking-widest">Awaiting telemetry synchronization... Core stable... Analysing civilian socio-economic pulse...</span>
              )}
            </div>
          </div>
          <div className="flex-shrink-0 px-6 h-full flex items-center gap-4 border-l border-white/10 bg-slate-900/50">
             <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-slate-500">TPS</span>
                <span className="text-[10px] mono text-emerald-400">0.67hz</span>
             </div>
             <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-slate-500">SYNC</span>
                <span className="text-[10px] mono text-indigo-400">100%</span>
             </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}} />

      {/* Background Ambience */}
      <div className="fixed inset-0 -z-50 pointer-events-none">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-indigo-500/5 blur-[160px] rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-purple-500/5 blur-[160px] rounded-full"></div>
      </div>
    </div>
  );
};

export default App;
