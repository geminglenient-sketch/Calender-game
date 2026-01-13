
import React, { useState, useEffect } from 'react';
import { GameMode, GameState, CalendarQuestion, HistoricalAnomaly } from './types';
import { generateTemporalRiddle, generateAnomaly } from './services/geminiService';
import { Button } from './components/ui/Button';
import { CalendarGrid } from './components/CalendarGrid';

const INITIAL_TIME = 60;

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    score: 0,
    multiplier: 1,
    level: 1,
    timeRemaining: INITIAL_TIME,
    status: 'menu',
    currentMode: GameMode.IDLE
  });

  const [currentRiddle, setCurrentRiddle] = useState<CalendarQuestion | null>(null);
  const [currentAnomaly, setCurrentAnomaly] = useState<HistoricalAnomaly | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);

  // Timer logic
  useEffect(() => {
    let timer: number;
    if (state.status === 'playing' && state.timeRemaining > 0) {
      timer = window.setInterval(() => {
        setState(prev => ({
          ...prev,
          timeRemaining: prev.timeRemaining - 1
        }));
      }, 1000);
    } else if (state.timeRemaining <= 0 && state.status === 'playing') {
      setState(prev => ({ ...prev, status: 'gameover' }));
    }
    return () => clearInterval(timer);
  }, [state.status, state.timeRemaining]);

  const startNewGame = (mode: GameMode) => {
    setState({
      score: 0,
      multiplier: 1,
      level: 1,
      timeRemaining: INITIAL_TIME,
      status: 'playing',
      currentMode: mode
    });
    setMessage(null);
    setLastAnswerCorrect(null);
    loadChallenge(mode, 1);
  };

  const loadChallenge = async (mode: GameMode, level: number) => {
    setIsLoading(true);
    setLastAnswerCorrect(null);
    setMessage(null);
    try {
      if (mode === GameMode.TIMELINE_ALCHEMIST) {
        const riddle = await generateTemporalRiddle(level);
        setCurrentRiddle(riddle);
      } else if (mode === GameMode.ANOMALY_HUNTER) {
        const anomaly = await generateAnomaly();
        setCurrentAnomaly(anomaly);
      } else if (mode === GameMode.DATE_DETECTIVE) {
        const years = [1776, 1865, 1914, 1945, 1969, 1989, 2001, 2020, 2024];
        const randomYear = years[Math.floor(Math.random() * years.length)];
        const randomMonth = Math.floor(Math.random() * 12);
        const randomDay = Math.floor(Math.random() * 28) + 1;
        
        const date = new Date(randomYear, randomMonth, randomDay);
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const correctDay = dayNames[date.getDay()];
        
        const options = [...dayNames].sort(() => Math.random() - 0.5);
        const selectedOptions = options.slice(0, 4).includes(correctDay) 
          ? options.slice(0, 4) 
          : [correctDay, ...options.filter(d => d !== correctDay).slice(0, 3)].sort(() => Math.random() - 0.5);

        setCurrentRiddle({
          question: `On what day of the week did ${date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} fall?`,
          answer: correctDay,
          options: selectedOptions,
          context: "Temporal hint: Every year the day of the week for a specific date shifts by one (or two in leap years)."
        });
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: "Temporal rift detected! Connection unstable.", type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const processAnswer = (isCorrect: boolean) => {
    setLastAnswerCorrect(isCorrect);
    if (isCorrect) {
      const points = 100 * state.multiplier;
      setState(prev => ({
        ...prev,
        score: prev.score + points,
        level: prev.level + 1,
        timeRemaining: Math.min(prev.timeRemaining + 8, 120),
        multiplier: Math.min(prev.multiplier + 0.2, 5)
      }));
      setMessage({ text: `Correct! +${points} Chronons assimilated.`, type: 'success' });
      setTimeout(() => loadChallenge(state.currentMode, state.level + 1), 1200);
    } else {
      setState(prev => ({
        ...prev,
        multiplier: 1,
        timeRemaining: Math.max(prev.timeRemaining - 12, 0)
      }));
      setMessage({ text: "Paradox detected! Timeline destabilizing.", type: 'error' });
      // Allow retry or wait briefly before clearing error
      setTimeout(() => {
        if (state.status === 'playing') setLastAnswerCorrect(null);
      }, 1500);
    }
  };

  const handleRiddleAnswer = (selected: string) => {
    if (currentRiddle) {
      processAnswer(selected === currentRiddle.answer);
    }
  };

  const handleAnomalyAnswer = (isFakeSelected: boolean) => {
    processAnswer(isFakeSelected);
  };

  const renderMenu = () => (
    <div className="flex flex-col items-center justify-center min-h-[85vh] text-center p-6">
      <div className="mb-16 relative">
        <div className="absolute inset-0 bg-indigo-500 blur-[120px] opacity-20 animate-pulse-slow rounded-full"></div>
        <div className="relative z-10">
          <h1 className="text-7xl md:text-9xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white via-zinc-200 to-zinc-600 uppercase italic">
            Chronos
          </h1>
          <div className="h-1 w-24 bg-indigo-500 mx-auto mb-6"></div>
          <p className="text-zinc-400 text-xl max-w-xl mx-auto font-light leading-relaxed">
            The calendar is fracturing. As a <span className="text-indigo-400 font-bold">Time Master</span>, you must solve temporal riddles and identify historical anomalies before entropy wins.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl px-4">
        {[
          { mode: GameMode.DATE_DETECTIVE, title: "Date Detective", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", desc: "Calculate days of the week for historical events.", color: "indigo" },
          { mode: GameMode.TIMELINE_ALCHEMIST, title: "Timeline Alchemist", icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", desc: "Solve Gemini's cryptic calendar riddles.", color: "purple" },
          { mode: GameMode.ANOMALY_HUNTER, title: "Anomaly Hunter", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", desc: "Spot fake history injected into our timeline.", color: "emerald" }
        ].map((item) => (
          <button 
            key={item.mode}
            onClick={() => startNewGame(item.mode)}
            className={`group relative p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl hover:border-indigo-500/50 hover:bg-zinc-900 transition-all duration-300 flex flex-col items-center text-center overflow-hidden`}
          >
            <div className={`absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity`}></div>
            <div className={`mb-6 p-5 bg-zinc-800 rounded-2xl text-indigo-400 group-hover:scale-110 transition-transform duration-500`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon}/></svg>
            </div>
            <h3 className="text-2xl font-bold mb-3 text-white">{item.title}</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );

  const renderGame = () => (
    <div className="max-w-5xl mx-auto py-12 px-6">
      {/* HUD */}
      <div className="flex flex-col md:flex-row gap-6 mb-12 sticky top-6 z-50">
        <div className="flex-1 bg-zinc-900/90 backdrop-blur-xl border border-zinc-800 p-5 rounded-2xl shadow-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Score</span>
            <div className="text-4xl font-black text-indigo-400 tabular-nums">{state.score.toLocaleString()}</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Multiplier</span>
            <div className="text-2xl font-bold text-zinc-400">x{state.multiplier.toFixed(1)}</div>
          </div>
        </div>
        
        <div className="flex-1 bg-zinc-900/90 backdrop-blur-xl border border-zinc-800 p-5 rounded-2xl shadow-2xl relative overflow-hidden flex items-center justify-between">
          <div 
            className={`absolute bottom-0 left-0 h-1 transition-all duration-1000 ${state.timeRemaining < 15 ? 'bg-red-500 animate-pulse' : 'bg-indigo-500'}`} 
            style={{ width: `${(state.timeRemaining / INITIAL_TIME) * 100}%` }}
          ></div>
          <div>
            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Temporal Stability</span>
            <div className={`text-4xl font-black tabular-nums ${state.timeRemaining < 15 ? 'text-red-500' : 'text-zinc-100'}`}>
              {state.timeRemaining}s
            </div>
          </div>
          <div className="h-10 w-10 flex items-center justify-center rounded-full bg-zinc-800">
             <span className="text-sm font-bold text-white">{state.level}</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`mb-8 p-6 rounded-2xl border flex items-center gap-4 animate-in fade-in zoom-in duration-300 ${
          message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
          message.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
          'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
        }`}>
          <div className={`p-2 rounded-lg ${message.type === 'success' ? 'bg-emerald-500/20' : message.type === 'error' ? 'bg-red-500/20' : 'bg-indigo-500/20'}`}>
            {message.type === 'success' ? <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> : <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>}
          </div>
          <p className="font-bold text-lg">{message.text}</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-zinc-500 font-bold uppercase tracking-widest text-sm animate-pulse text-center">Parsing Timeline Data...</p>
        </div>
      ) : (
        <div className="space-y-12 animate-in fade-in duration-700">
          {state.currentMode === GameMode.TIMELINE_ALCHEMIST || state.currentMode === GameMode.DATE_DETECTIVE ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M3 3v5h5"/><path d="M21 21v-5h-5"/></svg>
               </div>
              <h2 className="text-4xl font-black mb-8 leading-tight max-w-3xl text-white">{currentRiddle?.question}</h2>
              {currentRiddle?.context && (
                <div className="mb-10 flex gap-4 items-start bg-white/5 p-6 rounded-2xl border border-white/10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400 shrink-0 mt-1"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                  <p className="text-zinc-300 italic leading-relaxed">{currentRiddle.context}</p>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {currentRiddle?.options.map((option, idx) => (
                  <button 
                    key={idx} 
                    disabled={lastAnswerCorrect !== null}
                    onClick={() => handleRiddleAnswer(option)}
                    className={`group relative bg-zinc-800/50 hover:bg-indigo-600 border border-zinc-700 hover:border-indigo-400 p-8 rounded-2xl text-left transition-all active:scale-95 disabled:opacity-50`}
                  >
                    <span className="block text-zinc-500 text-xs font-bold mb-2 uppercase group-hover:text-indigo-200">Option {idx + 1}</span>
                    <span className="text-xl font-bold text-white leading-snug">{option}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : state.currentMode === GameMode.ANOMALY_HUNTER ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl">
              <div className="mb-12 text-center max-w-2xl mx-auto">
                <span className="inline-block px-4 py-1.5 bg-red-500/10 text-red-500 text-[10px] font-black rounded-full border border-red-500/20 mb-6 tracking-[0.2em] uppercase">Temporal Intersection: {currentAnomaly?.date}</span>
                <h2 className="text-4xl font-black mb-4 text-white">Identify the Falsehood</h2>
                <p className="text-zinc-400 text-lg font-light italic">One of these historical threads is a fabrication. Cut the lie.</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {[
                  { text: currentAnomaly?.realEvent, isFake: false },
                  { text: currentAnomaly?.fakeEvent, isFake: true }
                ].sort(() => Math.random() - 0.5).map((ev, idx) => (
                  <button 
                    key={idx} 
                    disabled={lastAnswerCorrect !== null}
                    onClick={() => handleAnomalyAnswer(ev.isFake)}
                    className="w-full p-10 rounded-3xl bg-zinc-800/30 hover:bg-zinc-800 border border-zinc-800 hover:border-indigo-500 transition-all text-left flex items-start gap-6 group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl group-hover:text-indigo-500">0{idx+1}</div>
                    <div className="shrink-0 h-12 w-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                      <span className="font-mono text-xl">{idx + 1}</span>
                    </div>
                    <p className="text-2xl leading-relaxed text-zinc-200 font-medium relative z-10 pr-12">{ev.text}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Educational Component */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center bg-zinc-900/30 p-10 rounded-[2rem] border border-zinc-800/50">
            <div className="space-y-6">
              <h4 className="text-xl font-bold text-white flex items-center gap-3">
                <span className="h-2 w-2 bg-indigo-500 rounded-full"></span>
                The Chronos Manual
              </h4>
              <p className="text-zinc-400 leading-relaxed">
                Mastering the calendar requires focus. The Gregorian calendar repeats every 400 years. Memorizing "anchor days" for each century can help you calculate any date mentally.
                <br /><br />
                Maintain stability by answering correctly. Paradoxes drain your timeline's energy faster than you think.
              </p>
            </div>
            <div className="flex justify-center md:justify-end">
               <CalendarGrid onSelect={() => {}} />
            </div>
          </div>
        </div>
      )}

      <div className="mt-20 flex justify-center">
        <Button variant="ghost" onClick={() => setState(prev => ({ ...prev, status: 'menu' }))} className="px-10 border border-zinc-800 hover:border-red-500/50 hover:text-red-400">
          Escape Simulation
        </Button>
      </div>
    </div>
  );

  const renderGameOver = () => (
    <div className="flex flex-col items-center justify-center min-h-[85vh] text-center p-6">
      <div className="mb-12 p-12 bg-red-600/5 border border-red-500/20 rounded-[3rem] relative overflow-hidden">
        <div className="absolute inset-0 bg-red-500/5 blur-3xl opacity-50 animate-pulse"></div>
        <h2 className="text-8xl font-black text-red-500 mb-4 tracking-tighter italic uppercase relative z-10">COLLAPSE</h2>
        <div className="h-1 w-32 bg-red-500 mx-auto mb-6 relative z-10"></div>
        <p className="text-zinc-400 text-2xl font-light relative z-10 italic">Your temporal footprint has vanished.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl mb-16">
        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl shadow-xl">
          <p className="text-zinc-500 text-[10px] uppercase font-black tracking-[0.3em] mb-2">Final Chronons</p>
          <p className="text-6xl font-black text-white tabular-nums">{state