import { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { Play, Square, Trash2, Plus, Minus } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { playSound, initAudio, setBpm } from './lib/audio';

const ROWS = [
  { id: 'synth-c5', instrument: 'synth', note: 'C5', color: 'bg-purple-500', icon: '🚀', name: 'Space' },
  { id: 'synth-g4', instrument: 'synth', note: 'G4', color: 'bg-fuchsia-500', icon: '🛸', name: 'UFO' },
  { id: 'guitar-e4', instrument: 'guitar', note: 'E4', color: 'bg-orange-500', icon: '🎸', name: 'Rock' },
  { id: 'guitar-c4', instrument: 'guitar', note: 'C4', color: 'bg-amber-500', icon: '🪕', name: 'Pluck' },
  { id: 'piano-a4', instrument: 'piano', note: 'A4', color: 'bg-yellow-400', icon: '⭐', name: 'Star' },
  { id: 'piano-f4', instrument: 'piano', note: 'F4', color: 'bg-lime-400', icon: '🐸', name: 'Frog' },
  { id: 'piano-d4', instrument: 'piano', note: 'D4', color: 'bg-green-500', icon: '🐢', name: 'Turtle' },
  { id: 'hihat', instrument: 'hihat', note: 'C4', color: 'bg-cyan-400', icon: '🪄', name: 'Magic' },
  { id: 'snare', instrument: 'snare', note: 'C4', color: 'bg-blue-500', icon: '👏', name: 'Clap' },
  { id: 'kick', instrument: 'kick', note: 'C1', color: 'bg-red-500', icon: '💥', name: 'Boom' },
];

const COLUMNS = 16;

export default function App() {
  const [grid, setGrid] = useState<Set<string>>(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [bpm, setBpmState] = useState(120);
  const [audioInitialized, setAudioInitialized] = useState(false);

  const gridRef = useRef(grid);
  gridRef.current = grid;

  useEffect(() => {
    let sequence: Tone.Sequence | null = null;

    if (audioInitialized) {
      sequence = new Tone.Sequence(
        (time, step) => {
          Tone.Draw.schedule(() => {
            setCurrentStep(step);
          }, time);

          ROWS.forEach((row) => {
            if (gridRef.current.has(`${row.id}-${step}`)) {
              playSound(row.instrument, row.note);
            }
          });
        },
        Array.from({ length: COLUMNS }, (_, i) => i),
        '16n'
      );

      sequence.start(0);
    }

    return () => {
      if (sequence) {
        sequence.dispose();
      }
    };
  }, [audioInitialized]);

  const toggleCell = (rowId: string, colIndex: number) => {
    if (!audioInitialized) return;
    const newGrid = new Set(grid);
    const cellId = `${rowId}-${colIndex}`;
    
    if (newGrid.has(cellId)) {
      newGrid.delete(cellId);
    } else {
      newGrid.add(cellId);
      // Play sound immediately when adding
      const row = ROWS.find(r => r.id === rowId);
      if (row) playSound(row.instrument, row.note);
    }
    setGrid(newGrid);
  };

  const clearGrid = () => {
    setGrid(new Set());
  };

  const handlePlayPause = async () => {
    if (!audioInitialized) {
      await initAudio();
      setAudioInitialized(true);
    }

    if (isPlaying) {
      Tone.Transport.pause();
      setIsPlaying(false);
    } else {
      Tone.Transport.start();
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    Tone.Transport.stop();
    Tone.Transport.position = 0;
    setCurrentStep(-1);
    setIsPlaying(false);
  };

  const handleBpmChange = (newBpm: number) => {
    const clamped = Math.max(60, Math.min(200, newBpm));
    setBpmState(clamped);
    setBpm(clamped);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white font-sans overflow-x-hidden selection:bg-pink-500 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-72 h-72 bg-pink-500/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>
      
      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        
        <header className="mb-10 text-center">
          <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 drop-shadow-sm">
            🎵 Magic Music Maker 🌈
          </h1>
          <p className="text-xl text-slate-400 font-medium">Create your own awesome beats!</p>
        </header>

        {/* Controls */}
        <div className="bg-slate-800/50 backdrop-blur-lg rounded-3xl p-6 mb-8 border border-slate-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              onClick={handlePlayPause}
              className={twMerge(
                "flex items-center justify-center w-16 h-16 rounded-full transition-all transform hover:scale-105 active:scale-95 shadow-lg",
                isPlaying ? "bg-amber-500 hover:bg-amber-400" : "bg-emerald-500 hover:bg-emerald-400",
                !audioInitialized && "animate-pulse"
              )}
            >
              {isPlaying ? <Square className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-2" />}
            </button>
            <button
              onClick={handleStop}
              disabled={!isPlaying && currentStep === -1}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-rose-500 hover:bg-rose-400 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
            >
              <Square className="w-6 h-6 fill-current" />
            </button>
          </div>

          <div className="flex items-center gap-6 bg-slate-900/50 py-3 px-6 rounded-2xl border border-slate-700">
            <span className="text-2xl font-bold text-slate-300">🐇 Speed</span>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => handleBpmChange(bpm - 10)}
                className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center hover:bg-slate-600 active:scale-95 transition-all"
              >
                <Minus className="w-6 h-6" />
              </button>
              <span className="text-3xl font-black text-cyan-400 w-16 text-center">{bpm}</span>
              <button 
                onClick={() => handleBpmChange(bpm + 10)}
                className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center hover:bg-slate-600 active:scale-95 transition-all"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
          </div>

          <button
            onClick={clearGrid}
            className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-700 hover:bg-red-500/80 transition-all font-bold text-lg text-white shadow-lg transform hover:-translate-y-1 active:translate-y-0"
          >
            <Trash2 className="w-6 h-6" />
            Clear All
          </button>
        </div>

        {/* Sequencer Grid */}
        <div className="relative">
          {!audioInitialized && (
            <div className="absolute inset-0 z-10 bg-slate-900/60 backdrop-blur-sm rounded-3xl flex items-center justify-center">
              <div className="bg-slate-800 p-8 rounded-3xl shadow-2xl border border-pink-500 text-center max-w-md animate-bounce">
                <span className="text-6xl mb-4 block">👋</span>
                <h2 className="text-3xl font-black mb-4 text-white">Ready to Play?</h2>
                <button 
                  onClick={handlePlayPause}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-xl px-8 py-4 rounded-full shadow-[0_0_40px_rgba(236,72,153,0.5)] hover:scale-105 active:scale-95 transition-all w-full"
                >
                  Click here to Start!
                </button>
              </div>
            </div>
          )}
          <div className="bg-slate-800/80 rounded-3xl p-6 shadow-2xl border border-slate-700 overflow-x-auto">
            <div className="min-w-[800px] relative">
            <div className="flex mb-4 pl-32 md:pl-48">
              {Array.from({ length: COLUMNS }).map((_, i) => (
                <div key={i} className="flex-1 flex justify-center">
                  <div className={twMerge(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-100",
                    currentStep === i 
                      ? "bg-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.8)] scale-125" 
                      : i % 4 === 0 
                        ? "bg-slate-700 text-slate-400" 
                        : "bg-slate-800 text-slate-600"
                  )}>
                    {i + 1}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              {ROWS.map((row) => (
                <div key={row.id} className="flex items-center group">
                  <div className="w-32 md:w-48 flex-shrink-0 flex items-center gap-3 pr-4 group-hover:translate-x-1 transition-transform">
                    <div className={twMerge("w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg border border-white/10", row.color)}>
                      {row.icon}
                    </div>
                    <span className="font-bold text-slate-300 md:text-lg hidden md:block">{row.name}</span>
                  </div>
                  
                  <div className="flex-1 flex gap-2">
                    {Array.from({ length: COLUMNS }).map((_, colIndex) => {
                      const isActive = grid.has(`${row.id}-${colIndex}`);
                      const isCurrentStep = currentStep === colIndex;
                      
                      return (
                        <button
                          key={colIndex}
                          onClick={() => toggleCell(row.id, colIndex)}
                          className={twMerge(
                            "flex-1 aspect-square rounded-xl transition-all duration-150 relative overflow-hidden active:scale-90 cursor-pointer",
                            isActive 
                              ? `${row.color} shadow-inner`
                              : "bg-slate-700/50 hover:bg-slate-600 border border-slate-600 shadow-sm",
                            isActive && isCurrentStep && "brightness-150 scale-110 shadow-[0_0_25px_rgba(255,255,255,0.6)] z-10",
                            !isActive && isCurrentStep && "bg-slate-500 border-slate-400 scale-105 z-10",
                            colIndex % 4 === 0 && !isActive && !isCurrentStep && "bg-slate-700/80 border-slate-500"
                          )}
                        >
                          {isActive && (
                            <div className="absolute inset-0 bg-white/20 shadow-[inset_0_2px_4px_rgba(255,255,255,0.4)]"></div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>

      </div>
    </div>
  );
}
