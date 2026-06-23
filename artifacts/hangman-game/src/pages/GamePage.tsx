import { useState, useEffect, useCallback, useRef } from "react";
import { useGame } from "@/context/GameContext";
import { playCorrect, playWrong, playWin, playLose, playKeyClick } from "@/lib/sounds";

const WORDS_BY_CATEGORY: Record<string, string[]> = {
  Programming:        ["PYTHON", "VARIABLE", "FUNCTION", "ALGORITHM", "DEBUGGING", "COMPILER", "ITERATOR", "RECURSION", "BOOLEAN", "INTEGER", "LIBRARY", "SYNTAX"],
  Animals:            ["ELEPHANT", "DOLPHIN", "PENGUIN", "CHEETAH", "GORILLA", "FLAMINGO", "CROCODILE", "KANGAROO", "OCTOPUS", "GIRAFFE", "PLATYPUS", "CHAMELEON"],
  Countries:          ["BRAZIL", "FRANCE", "GERMANY", "AUSTRALIA", "MEXICO", "JAPAN", "CANADA", "EGYPT", "INDIA", "NORWAY", "ARGENTINA", "PORTUGAL"],
  "Computer Science": ["NETWORK", "DATABASE", "INTERFACE", "PROTOCOL", "FRAMEWORK", "HARDWARE", "SOFTWARE", "ENCRYPTION", "BANDWIDTH", "CACHE", "BINARY", "COMPILER"],
  Games:              ["HANGMAN", "CHESS", "PUZZLE", "ARCADE", "DUNGEON", "WARRIOR", "QUEST", "WIZARD", "DRAGON", "STRATEGY", "TREASURE", "ADVENTURE"],
};

const DIFFICULTY = {
  Easy:   { maxWrong: 8,  label: "Easy",   color: "text-green-400",  bgColor: "bg-green-500/20 border-green-500/30",  timeLimit: 0 },
  Medium: { maxWrong: 6,  label: "Medium", color: "text-yellow-400", bgColor: "bg-yellow-500/20 border-yellow-500/30", timeLimit: 0 },
  Hard:   { maxWrong: 4,  label: "Hard",   color: "text-red-400",    bgColor: "bg-red-500/20 border-red-500/30",       timeLimit: 0 },
  Timed:  { maxWrong: 6,  label: "Timed",  color: "text-cyan-400",   bgColor: "bg-cyan-500/20 border-cyan-500/30",     timeLimit: 60 },
} as const;
type Difficulty = keyof typeof DIFFICULTY;

const ALL_CATEGORIES = Object.keys(WORDS_BY_CATEGORY);
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const WORD_OF_THE_DAY_INDEX = new Date().getDate() % 12;

function pickWord(category: string): string {
  const words = WORDS_BY_CATEGORY[category] ?? WORDS_BY_CATEGORY["Programming"];
  return words[Math.floor(Math.random() * words.length)];
}
function getWordOfDay(): { word: string; category: string } {
  const allEntries = Object.entries(WORDS_BY_CATEGORY).flatMap(([cat, words]) =>
    words.map(w => ({ word: w, category: cat }))
  );
  return allEntries[WORD_OF_THE_DAY_INDEX % allEntries.length];
}
function calcScore(wrongGuesses: number, timeLeft: number, difficulty: Difficulty, maxWrong: number): number {
  const base = 100;
  const wrongPenalty = wrongGuesses * 10;
  const diffBonus = difficulty === "Hard" ? 50 : difficulty === "Timed" ? 40 : difficulty === "Medium" ? 20 : 0;
  const timeBonus = difficulty === "Timed" ? Math.round(timeLeft * 1.5) : 0;
  const perfectBonus = wrongGuesses === 0 ? 50 : 0;
  return Math.max(0, base - wrongPenalty + diffBonus + timeBonus + perfectBonus);
}

interface GameState {
  word: string;
  category: string;
  guessed: Set<string>;
  wrong: string[];
  status: "idle" | "playing" | "won" | "lost";
  startTime: number;
  hintsUsed: number;
}

function initGame(category: string, difficulty: Difficulty, wordOfDay?: { word: string; category: string }): GameState {
  const chosen = wordOfDay ?? { word: pickWord(category), category };
  return {
    word: chosen.word,
    category: chosen.category,
    guessed: new Set(),
    wrong: [],
    status: "playing",
    startTime: Date.now(),
    hintsUsed: 0,
  };
}

export function GamePage() {
  const { currentPlayer, recordGame } = useGame();
  const [category, setCategory]   = useState("Programming");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [isWotd, setIsWotd]       = useState(false);
  const [game, setGame]           = useState<GameState>(() => initGame("Programming", "Medium"));
  const [shake, setShake]         = useState(false);
  const [lastGuess, setLastGuess] = useState<{ letter: string; correct: boolean } | null>(null);
  const [muted, setMuted]         = useState(false);
  const [timeLeft, setTimeLeft]   = useState(60);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [newAchievement, setNewAchievement] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cfg      = DIFFICULTY[difficulty];
  const maxWrong = cfg.maxWrong;
  const wrongCount   = game.wrong.length;
  const displayWord  = game.word.split("").map(l => (game.guessed.has(l) ? l : "_"));
  const isWon  = game.status === "won";
  const isLost = game.status === "lost";
  const isDone = isWon || isLost;

  // Timer
  useEffect(() => {
    if (difficulty !== "Timed" || isDone) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    setTimeLeft(60);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setGame(prev => prev.status === "playing" ? { ...prev, status: "lost" } : prev);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [game.startTime, difficulty]);

  const handleGuess = useCallback((letter: string) => {
    if (isDone || game.guessed.has(letter)) return;
    if (!muted) playKeyClick();
    const isCorrect = game.word.includes(letter);
    setGame(prev => {
      const newGuessed = new Set(prev.guessed).add(letter);
      const newWrong   = isCorrect ? prev.wrong : [...prev.wrong, letter];
      const allRevealed = prev.word.split("").every(l => newGuessed.has(l));
      const newStatus = allRevealed ? "won" : newWrong.length >= maxWrong ? "lost" : "playing";
      return { ...prev, guessed: newGuessed, wrong: newWrong, status: newStatus };
    });
    setLastGuess({ letter, correct: isCorrect });
    if (isCorrect) { if (!muted) playCorrect(); }
    else { if (!muted) playWrong(); setShake(true); setTimeout(() => setShake(false), 400); }
  }, [game.word, game.guessed, isDone, muted, maxWrong]);

  const handleHint = () => {
    if (isDone || game.hintsUsed >= 2) return;
    const unrevealed = game.word.split("").filter(l => !game.guessed.has(l));
    if (unrevealed.length === 0) return;
    const letter = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    setGame(prev => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }));
    handleGuess(letter);
  };

  useEffect(() => {
    if (isDone && currentPlayer) {
      if (timerRef.current) clearInterval(timerRef.current);
      const duration = Math.round((Date.now() - game.startTime) / 1000);
      const score = isWon ? calcScore(wrongCount, timeLeft, difficulty, maxWrong) : 0;
      setFinalScore(score);
      recordGame({ playerId: currentPlayer.id, word: game.word, result: isWon ? "win" : "loss", wrongGuesses: wrongCount, category: game.category, duration });
      if (!muted) setTimeout(() => { isWon ? playWin() : playLose(); }, 100);
      if (isWon && wrongCount === 0) setNewAchievement("✨ Flawless! Zero wrong guesses!");
      else if (isWon && currentPlayer.currentStreak >= 4) setNewAchievement("🔥 Streak extended!");
    }
  }, [isDone]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const l = e.key.toUpperCase();
      if (ALPHABET.includes(l)) handleGuess(l);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [handleGuess]);

  const startNew = (opts?: { cat?: string; diff?: Difficulty; wotd?: boolean }) => {
    const cat  = opts?.cat  ?? category;
    const diff = opts?.diff ?? difficulty;
    const wotd = opts?.wotd ?? false;
    setCategory(cat);
    setDifficulty(diff);
    setIsWotd(wotd);
    setGame(initGame(cat, diff, wotd ? getWordOfDay() : undefined));
    setLastGuess(null);
    setShake(false);
    setFinalScore(null);
    setNewAchievement(null);
    if (diff === "Timed") setTimeLeft(60);
  };

  const hintsLeft = 2 - game.hintsUsed;
  const wotd = getWordOfDay();

  return (
    <div className="p-6 space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground">🎮 Hangman</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Playing as <span className="text-primary font-semibold">{currentPlayer?.avatar} {currentPlayer?.name}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Difficulty */}
          <div className="flex rounded-xl overflow-hidden border border-input bg-card text-xs font-semibold">
            {(Object.keys(DIFFICULTY) as Difficulty[]).map(d => (
              <button
                key={d}
                onClick={() => startNew({ diff: d })}
                className={`px-3 py-2 transition-all ${difficulty === d ? `${DIFFICULTY[d].bgColor} ${DIFFICULTY[d].color} border` : "text-muted-foreground hover:text-foreground"}`}
              >
                {d}
              </button>
            ))}
          </div>
          {/* Category */}
          <select
            value={category}
            onChange={e => startNew({ cat: e.target.value })}
            className="px-3 py-2 rounded-xl bg-card border border-input text-foreground text-sm focus:outline-none focus:border-primary"
          >
            {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {/* Word of the Day */}
          <button
            onClick={() => startNew({ wotd: true })}
            title="Word of the Day"
            className={`px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${isWotd ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-card border-input text-muted-foreground hover:text-amber-400 hover:border-amber-400/40"}`}
          >
            ☀️ WotD
          </button>
          {/* Mute */}
          <button onClick={() => setMuted(m => !m)} className={`w-9 h-9 rounded-xl flex items-center justify-center text-base border transition-all ${muted ? "bg-muted border-border text-muted-foreground" : "bg-primary/10 border-primary/30 text-primary"}`}>
            {muted ? "🔇" : "🔊"}
          </button>
          {/* New Game */}
          <button onClick={() => startNew()} className="px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-primary/20 hover:text-primary transition-all">
            New Game
          </button>
        </div>
      </div>

      {/* Achievement pop */}
      {newAchievement && (
        <div className="pop-in flex items-center gap-3 px-4 py-3 rounded-xl bg-yellow-400/10 border border-yellow-400/30 text-yellow-300 text-sm font-semibold">
          🏅 Achievement: {newAchievement}
        </div>
      )}

      {/* Word of the Day banner */}
      {isWotd && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-medium">
          ☀️ <strong>Word of the Day</strong> — Category: <span className="text-accent">{wotd.category}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Timer (Timed mode) */}
          {difficulty === "Timed" && !isDone && (
            <div className={`rounded-2xl p-3 border text-center ${timeLeft <= 10 ? "bg-red-500/15 border-red-500/40" : "bg-cyan-500/10 border-cyan-500/30"}`}>
              <div className={`text-4xl font-bold font-mono ${timeLeft <= 10 ? "text-red-400" : "text-cyan-400"}`}>
                {String(Math.floor(timeLeft / 60)).padStart(2,"0")}:{String(timeLeft % 60).padStart(2,"0")}
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className={`h-1.5 rounded-full transition-all ${timeLeft <= 10 ? "bg-red-400" : "bg-cyan-400"}`}
                  style={{ width: `${(timeLeft / 60) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Hangman drawing */}
          <div className={`glass-card rounded-2xl p-5 flex flex-col items-center ${shake ? "shake" : ""}`}>
            <HangmanSVG wrongCount={wrongCount} maxWrong={maxWrong} />
            <div className="mt-3 flex gap-1.5">
              {Array.from({ length: maxWrong }, (_, i) => (
                <div key={i} className={`w-2.5 h-2.5 rounded-full transition-all ${i < wrongCount ? "bg-red-500 scale-110" : "bg-muted border border-muted-foreground/20"}`} />
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {wrongCount === 0 ? "No mistakes yet!" :
               wrongCount < maxWrong - 1 ? `${maxWrong - wrongCount} chances left` :
               wrongCount === maxWrong - 1 ? "🚨 Last chance!" : "💀 Game over!"}
            </p>
          </div>

          {/* Info + Hint */}
          <div className="glass-card rounded-2xl p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Category</span>
              <span className="text-xs font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">{game.category}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Difficulty</span>
              <span className={`text-xs font-bold ${cfg.color}`}>{cfg.label}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Letters</span>
              <span className="text-xs font-mono text-primary font-bold">{game.word.length} letters</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Score potential</span>
              <span className="text-xs text-yellow-400 font-semibold">
                {isWon ? `+${finalScore} pts` : `up to ${calcScore(0, timeLeft, difficulty, maxWrong)} pts`}
              </span>
            </div>
            <div className="pt-1 border-t border-border">
              <button
                onClick={handleHint}
                disabled={isDone || hintsLeft === 0}
                className={`w-full py-2 rounded-xl text-xs font-semibold transition-all border ${
                  hintsLeft > 0 && !isDone
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    : "bg-muted border-border text-muted-foreground cursor-not-allowed opacity-60"
                }`}
              >
                💡 Use Hint ({hintsLeft} left)
              </button>
            </div>
          </div>

          {/* Wrong letters */}
          {game.wrong.length > 0 && (
            <div className="glass-card rounded-2xl p-4">
              <div className="text-xs text-muted-foreground mb-2">Wrong guesses</div>
              <div className="flex flex-wrap gap-1.5">
                {game.wrong.map(l => (
                  <span key={l} className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-400 font-mono font-bold text-sm border border-red-500/30">{l}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="lg:col-span-3 space-y-5">
          {/* Word display */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex justify-center flex-wrap gap-3 mb-3">
              {displayWord.map((ch, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <span className={`text-2xl font-bold font-mono w-9 text-center transition-all ${ch !== "_" ? "text-primary pop-in" : "text-transparent"}`}>
                    {ch !== "_" ? ch : "?"}
                  </span>
                  <div className={`h-0.5 w-9 rounded-full ${ch !== "_" ? "bg-primary" : "bg-muted-foreground/40"}`} />
                </div>
              ))}
            </div>
            {lastGuess && !isDone && (
              <div className={`text-center text-sm font-medium ${lastGuess.correct ? "text-green-400" : "text-red-400"}`}>
                {lastGuess.correct ? `✅ "${lastGuess.letter}" is in the word!` : `❌ "${lastGuess.letter}" is not in the word`}
              </div>
            )}
          </div>

          {/* Result */}
          {isDone && (
            <div className={`rounded-2xl p-5 text-center border ${isWon ? "bg-green-500/10 border-green-500/30" : "bg-red-500/10 border-red-500/30"}`}>
              <div className="text-4xl mb-2 float">{isWon ? "🎉" : "💀"}</div>
              <div className={`text-2xl font-bold mb-1 ${isWon ? "text-green-400" : "text-red-400"}`}>
                {isWon ? "You Won!" : "Game Over!"}
              </div>
              <div className="text-muted-foreground mb-1">
                Word: <span className="font-mono font-bold text-foreground text-lg">{game.word}</span>
              </div>
              {isWon && finalScore !== null && (
                <div className="flex justify-center gap-4 my-3">
                  <div className="px-4 py-2 rounded-xl bg-yellow-400/10 border border-yellow-400/20">
                    <div className="text-xl font-bold text-yellow-400">+{finalScore}</div>
                    <div className="text-xs text-muted-foreground">Score</div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
                    <div className="text-xl font-bold text-primary">{wrongCount === 0 ? "✨ Perfect" : `${wrongCount} wrong`}</div>
                    <div className="text-xs text-muted-foreground">Accuracy</div>
                  </div>
                  {difficulty === "Timed" && (
                    <div className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                      <div className="text-xl font-bold text-cyan-400">{timeLeft}s</div>
                      <div className="text-xs text-muted-foreground">Left on clock</div>
                    </div>
                  )}
                </div>
              )}
              <button
                onClick={() => startNew()}
                className="mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-105 transition-all shadow-lg"
              >
                Play Again
              </button>
            </div>
          )}

          {/* Keyboard */}
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-muted-foreground mb-3">Click a letter or press your keyboard</div>
            <div className="space-y-2">
              {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map(row => (
                <div key={row} className="flex justify-center gap-1.5">
                  {row.split("").map(letter => {
                    const isGuessed = game.guessed.has(letter);
                    const isCorrect = isGuessed && game.word.includes(letter);
                    const isWrong   = isGuessed && !game.word.includes(letter);
                    return (
                      <button
                        key={letter}
                        onClick={() => handleGuess(letter)}
                        disabled={isGuessed || isDone}
                        className={`letter-btn w-9 h-10 rounded-xl text-sm font-bold font-mono transition-all border ${
                          isCorrect ? "bg-green-500/20 text-green-400 border-green-500/40 cursor-default" :
                          isWrong   ? "bg-red-500/10 text-red-400/40 border-red-500/20 cursor-default opacity-40" :
                          isDone    ? "bg-muted text-muted-foreground border-border cursor-default opacity-50" :
                          "bg-card text-foreground border-input hover:bg-primary hover:text-white hover:border-primary cursor-pointer"
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HangmanSVG({ wrongCount, maxWrong }: { wrongCount: number; maxWrong: number }) {
  const ratio = maxWrong > 0 ? wrongCount / maxWrong : 0;
  const col = ratio >= 1 ? "#ef4444" : ratio >= 0.6 ? "#f97316" : "#a855f7";
  const steps = Math.round((wrongCount / maxWrong) * 6);
  return (
    <svg viewBox="0 0 160 180" className="w-44 h-44" style={{ filter: "drop-shadow(0 0 8px rgba(147,51,234,0.4))" }}>
      <line x1="20" y1="170" x2="140" y2="170" stroke="#6b21a8" strokeWidth="4" strokeLinecap="round"/>
      <line x1="60" y1="170" x2="60" y2="10"   stroke="#7c3aed" strokeWidth="4" strokeLinecap="round"/>
      <line x1="60" y1="10"  x2="110" y2="10"  stroke="#7c3aed" strokeWidth="4" strokeLinecap="round"/>
      <line x1="110" y1="10" x2="110" y2="30"  stroke="#7c3aed" strokeWidth="4" strokeLinecap="round"/>
      {steps >= 1 && <circle cx="110" cy="45" r="15" stroke={col} strokeWidth="3" fill="none"/>}
      {steps >= 2 && <line x1="110" y1="60" x2="110" y2="110" stroke={col} strokeWidth="3" strokeLinecap="round"/>}
      {steps >= 3 && <line x1="110" y1="75" x2="85"  y2="95"  stroke={col} strokeWidth="3" strokeLinecap="round"/>}
      {steps >= 4 && <line x1="110" y1="75" x2="135" y2="95"  stroke={col} strokeWidth="3" strokeLinecap="round"/>}
      {steps >= 5 && <line x1="110" y1="110" x2="85" y2="140" stroke={col} strokeWidth="3" strokeLinecap="round"/>}
      {steps >= 6 && <line x1="110" y1="110" x2="135" y2="140" stroke={col} strokeWidth="3" strokeLinecap="round"/>}
      {steps >= 6 && (
        <>
          <line x1="104" y1="41" x2="108" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
          <line x1="108" y1="41" x2="104" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
          <line x1="112" y1="41" x2="116" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
          <line x1="116" y1="41" x2="112" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
        </>
      )}
    </svg>
  );
}
