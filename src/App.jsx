import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  BookOpen, 
  Home, 
  Star, 
  ArrowLeft, 
  Volume2, 
  Trophy,
  Undo2,
  ChevronRight,
  GraduationCap,
  Sparkles,
  Lock,
  CheckCircle2,
  RefreshCcw
} from 'lucide-react';

// --- BASE DE DATOS PEDAGÓGICA ---
const CONSONANTS = [
  { char: 'M', color: 'bg-rose-400', unlocked: true },
  { char: 'P', color: 'bg-blue-400', unlocked: true },
  { char: 'S', color: 'bg-emerald-400', unlocked: true },
  { char: 'L', color: 'bg-amber-400', unlocked: true },
  { char: 'T', color: 'bg-purple-400', unlocked: true },
  { char: 'D', color: 'bg-cyan-400', unlocked: true },
  { char: 'N', color: 'bg-orange-400', unlocked: true },
  { char: 'F', color: 'bg-pink-400', unlocked: true },
];

const VOWELS = ['A', 'E', 'I', 'O', 'U'];

const CHALLENGES = [
  // NIVEL 1: 2 SÍLABAS
  { id: 1, word: 'MAPA', syllables: ['MA', 'PA'], image: '🗺️', level: 1 },
  { id: 2, word: 'MESA', syllables: ['ME', 'SA'], image: '🪑', level: 1 },
  { id: 3, word: 'PALA', syllables: ['PA', 'LA'], image: '🧹', level: 1 },
  { id: 4, word: 'SOPA', syllables: ['SO', 'PA'], image: '🥣', level: 1 },
  { id: 5, word: 'LUPA', syllables: ['LU', 'PA'], image: '🔍', level: 1 },
  { id: 6, word: 'PUMA', syllables: ['PU', 'MA'], image: '🐆', level: 1 },
  { id: 7, word: 'SAPO', syllables: ['SA', 'PO'], image: '🐸', level: 1 },
  { id: 8, word: 'MAMÁ', syllables: ['MA', 'MÁ'], image: '👩', level: 1 },
  
  // NIVEL 2: 3 SÍLABAS
  { id: 9, word: 'TOMATE', syllables: ['TO', 'MA', 'TE'], image: '🍅', level: 2 },
  { id: 10, word: 'PELOTA', syllables: ['PE', 'LO', 'TA'], image: '⚽', level: 2 },
  { id: 11, word: 'MALETA', syllables: ['MA', 'LE', 'TA'], image: '💼', level: 2 },
  { id: 12, word: 'PALOMA', syllables: ['PA', 'LO', 'MA'], image: '🕊️', level: 2 },
  { id: 13, word: 'COMIDA', syllables: ['CO', 'MI', 'DA'], image: '🥗', level: 2 },
  
  // NIVEL 3: COMPLEJAS
  { id: 14, word: 'MOLINO', syllables: ['MO', 'LI', 'NO'], image: '🌬️', level: 3 },
  { id: 15, word: 'PANTALÓN', syllables: ['PAN', 'TA', 'LÓN'], image: '👖', level: 3 },
  { id: 16, word: 'ESTRELLA', syllables: ['ES', 'TRE', 'LLA'], image: '⭐', level: 3 },
  { id: 17, word: 'TELÉFONO', syllables: ['TE', 'LÉ', 'FO', 'NO'], image: '☎️', level: 3 },
];

// --- UTILIDADES ---
const normalizeText = (text) => 
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

// --- COMPONENTES ---

const AnimatedButton = ({ children, onClick, color = "bg-blue-500", disabled = false, className = "" }) => (
  <motion.button
    whileHover={!disabled ? { scale: 1.05, y: -2 } : {}}
    whileTap={!disabled ? { scale: 0.95 } : {}}
    onClick={onClick}
    disabled={disabled}
    className={`${color} ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : 'shadow-[0_6px_0_rgb(0,0,0,0.1)] border-b-4 border-black/10'} 
      text-white font-bold py-4 px-6 rounded-[1.5rem] flex items-center justify-center gap-3 transition-all ${className}`}
  >
    {children}
  </motion.button>
);

const App = () => {
  const [view, setView] = useState('splash');
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [unlockedWords, setUnlockedWords] = useState([]);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [userSelection, setUserSelection] = useState([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [labState, setLabState] = useState({ consonant: CONSONANTS[0], result: "" });

  const speak = useCallback((text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-ES';
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }
  }, []);

  const filteredChallenges = useMemo(() => 
    CHALLENGES.filter(c => c.level === selectedLevel), 
  [selectedLevel]);

  const currentChallenge = filteredChallenges[currentChallengeIndex] || filteredChallenges[0];

  const handleSyllableClick = (syllable) => {
    if (isSuccess || userSelection.length >= currentChallenge.syllables.length) return;
    
    const newSelection = [...userSelection, syllable];
    setUserSelection(newSelection);
    speak(syllable);

    const attempt = normalizeText(newSelection.join(''));
    const target = normalizeText(currentChallenge.word);

    if (attempt === target) {
      handleWin();
    } else if (newSelection.length === currentChallenge.syllables.length) {
      speak("Inténtalo de nuevo");
      setTimeout(() => setUserSelection([]), 1000);
    }
  };

  const handleWin = () => {
    setIsSuccess(true);
    setScore(s => s + 20);
    if (!unlockedWords.includes(currentChallenge.word)) {
      setUnlockedWords(prev => [...prev, currentChallenge.word]);
    }
    speak("¡Excelente! " + currentChallenge.word);
    
    setTimeout(() => {
      setIsSuccess(false);
      setUserSelection([]);
      if (currentChallengeIndex < filteredChallenges.length - 1) {
        setCurrentChallengeIndex(prev => prev + 1);
      } else {
        setView('map');
        setCurrentChallengeIndex(0);
      }
    }, 2500);
  };

  const syllablePool = useMemo(() => {
    if (!currentChallenge) return [];
    const distractors = ["MA", "PE", "SI", "LA", "TO", "DE", "NU", "SA", "LO", "RA"];
    const combined = [...currentChallenge.syllables, ...distractors.slice(0, 4)];
    return combined
      .map(value => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }, [currentChallenge?.id]);

  // --- VISTAS ---

  const renderSplash = () => (
    <div className="min-h-screen bg-rose-500 flex flex-col items-center justify-center text-white p-6 cursor-pointer" onClick={() => setView('home')}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-white p-10 rounded-[3rem] mb-8 shadow-2xl">
        <GraduationCap size={100} className="text-rose-500" />
      </motion.div>
      <h1 className="text-7xl font-black mb-4 italic tracking-tight">Leer en 1, 2, 3</h1>
      <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} className="text-2xl font-bold uppercase tracking-widest">
        Toca para jugar
      </motion.p>
    </div>
  );

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-8">
      <div className="text-center space-y-2">
        <h2 className="text-5xl font-black text-slate-800">¿Qué quieres hacer hoy?</h2>
        <p className="text-slate-500 text-xl font-medium">Aprender a leer es divertido</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl px-4">
        <AnimatedButton onClick={() => setView('map')} color="bg-emerald-500 h-64 text-3xl flex-col">
          <Play size={64} fill="currentColor" />
          Aventura
        </AnimatedButton>
        <AnimatedButton onClick={() => setView('lab')} color="bg-blue-500 h-64 text-3xl flex-col">
          <BookOpen size={64} />
          Laboratorio
        </AnimatedButton>
      </div>
    </div>
  );

  const renderGame = () => (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="bg-white rounded-[3.5rem] p-12 shadow-2xl relative border-8 border-slate-50 min-h-[500px] flex flex-col items-center justify-center">
        <AnimatePresence>
          {isSuccess && (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 z-50 bg-emerald-500 rounded-[3rem] flex flex-col items-center justify-center text-white">
              <Sparkles size={120} className="mb-4 animate-pulse" />
              <h2 className="text-7xl font-black italic">¡BIEN HECHO!</h2>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-[180px] leading-none mb-12 select-none drop-shadow-2xl">
          {currentChallenge.image}
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {currentChallenge.syllables.map((s, i) => (
            <div 
              key={i} 
              className={`w-28 h-32 md:w-36 md:h-40 rounded-[2rem] border-4 flex items-center justify-center text-5xl font-black transition-all transform
                ${userSelection[i] ? 'bg-rose-500 text-white border-rose-600 shadow-xl scale-105' : 'bg-slate-50 border-dashed border-slate-200 text-transparent'}`}
            >
              {userSelection[i] || ""}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-200/60 p-8 rounded-[3rem] backdrop-blur-sm shadow-inner">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {syllablePool.map((s, i) => (
            <motion.button
              key={`${currentChallenge.id}-${i}`}
              whileHover={{ y: -5, scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleSyllableClick(s)}
              className="bg-white h-24 rounded-[1.5rem] shadow-md flex items-center justify-center text-3xl font-black text-slate-700 border-2 border-white hover:border-rose-300 transition-all"
            >
              {s}
            </motion.button>
          ))}
          <button 
            onClick={() => { setUserSelection([]); speak("Borrado"); }}
            className="bg-slate-300 h-24 rounded-[1.5rem] flex items-center justify-center text-slate-600 hover:bg-rose-200 hover:text-rose-600 transition-colors shadow-md"
          >
            <RefreshCcw size={32} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F0F7FF] text-slate-900 overflow-x-hidden pb-10" style={{ fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif' }}>
      
      {view === 'splash' ? renderSplash() : (
        <>
          {/* HEADER PERSISTENTE */}
          <nav className="p-4 md:px-10 flex justify-between items-center bg-white/90 backdrop-blur-md sticky top-0 z-40 shadow-sm mb-6">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setView('home')} 
                className="w-14 h-14 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-lg hover:rotate-6 transition-transform"
              >
                <Home size={28} />
              </button>
              <h1 className="hidden md:block text-2xl font-black text-slate-700 italic">Leer en 1, 2, 3</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-amber-100 px-6 py-2 rounded-full border-2 border-amber-300 flex items-center gap-2 shadow-sm">
                <Star className="text-amber-500 fill-amber-500" size={24} />
                <span className="font-black text-2xl text-amber-700">{score}</span>
              </div>
              <button onClick={() => setView('library')} className="p-3 bg-white border-2 border-slate-100 rounded-2xl text-slate-500 hover:bg-slate-50 transition-colors">
                <Trophy size={28} />
              </button>
            </div>
          </nav>

          <main className="container mx-auto px-4">
            <AnimatePresence mode="wait">
              {view === 'home' && <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{renderHome()}</motion.div>}
              
              {view === 'map' && (
                <motion.div key="map" initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-8 py-10">
                  <h2 className="text-5xl font-black text-center text-slate-800 mb-12">Escoge tu Nivel</h2>
                  <div className="grid md:grid-cols-3 gap-8">
                    {[
                      { id: 1, name: "Semilla", icon: "🌱", color: "bg-emerald-500", desc: "Palabras de 2 sílabas" },
                      { id: 2, name: "Brote", icon: "🌿", color: "bg-blue-500", desc: "Palabras de 3 sílabas" },
                      { id: 3, name: "Árbol", icon: "🌳", color: "bg-rose-500", desc: "Palabras difíciles" }
                    ].map(l => (
                      <AnimatedButton key={l.id} color={`${l.color} h-80 flex-col`} onClick={() => { setSelectedLevel(l.id); setCurrentChallengeIndex(0); setView('game'); }}>
                        <span className="text-8xl mb-4">{l.icon}</span>
                        <span className="text-3xl font-black uppercase tracking-tight">{l.name}</span>
                        <p className="opacity-80 font-bold">{l.desc}</p>
                      </AnimatedButton>
                    ))}
                  </div>
                </motion.div>
              )}

              {view === 'game' && <motion.div key="game" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{renderGame()}</motion.div>}

              {view === 'lab' && (
                <motion.div key="lab" initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="max-w-4xl mx-auto space-y-8">
                  <div className="bg-white rounded-[3.5rem] p-16 shadow-2xl flex flex-col items-center justify-center min-h-[450px] border-b-[12px] border-slate-100">
                    <motion.div key={labState.result} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="text-[12rem] font-black text-blue-600 drop-shadow-xl">
                      {labState.result || "..."}
                    </motion.div>
                    <p className="text-slate-400 text-xl font-bold mt-10">¡Mezcla letras y escucha!</p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm flex flex-wrap gap-4 justify-center">
                      {CONSONANTS.map(c => (
                        <button 
                          key={c.char}
                          onClick={() => { setLabState({ ...labState, consonant: c, result: "" }); speak(c.char); }}
                          className={`w-16 h-16 rounded-2xl font-black text-2xl flex items-center justify-center transition-all
                            ${labState.consonant.char === c.char ? 'bg-blue-600 text-white shadow-xl scale-110' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                        >
                          {c.char}
                        </button>
                      ))}
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm flex gap-4 justify-center">
                      {VOWELS.map(v => (
                        <button 
                          key={v}
                          onClick={() => { 
                            const res = labState.consonant.char + v;
                            setLabState({ ...labState, result: res });
                            speak(res);
                          }}
                          className="w-16 h-16 rounded-full border-4 border-slate-100 font-black text-3xl flex items-center justify-center hover:scale-110 text-slate-700 bg-white shadow-sm"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {view === 'library' && (
                <motion.div key="lib" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                  <h2 className="text-4xl font-black text-center text-slate-800">Tus Palabras Ganadas</h2>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    {unlockedWords.length === 0 ? (
                      <div className="col-span-full py-20 text-center text-slate-300">
                        <Trophy size={80} className="mx-auto mb-4 opacity-10" />
                        <p className="text-2xl font-bold italic">¡Empieza a jugar para llenar tu trofeo!</p>
                      </div>
                    ) : (
                      unlockedWords.map(w => {
                        const original = CHALLENGES.find(c => c.word === w);
                        return (
                          <motion.div key={w} whileHover={{ y: -5 }} onClick={() => speak(w)} className="bg-white p-6 rounded-[2rem] shadow-md flex flex-col items-center gap-3 cursor-pointer border-2 border-transparent hover:border-emerald-300">
                            <span className="text-6xl">{original?.image}</span>
                            <span className="font-black text-slate-700 text-xl">{w}</span>
                          </motion.div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </>
      )}
    </div>
  );
};

export default App;