import { useState, useEffect, useCallback, useRef } from "react";
import { useGame } from "@/context/GameContext";
import { playCorrect, playWrong, playWin, playLose, playKeyClick } from "@/lib/sounds";
import { Confetti } from "@/components/Confetti";

const WORDS_BY_CATEGORY: Record<string, { words: string[]; emoji: string }> = {
  Programming:        { emoji: "💻", words: ["PYTHON","VARIABLE","FUNCTION","ALGORITHM","DEBUGGING","COMPILER","ITERATOR","RECURSION","BOOLEAN","INTEGER","LIBRARY","SYNTAX","FRAMEWORK","INTERFACE"] },
  Animals:            { emoji: "🦁", words: ["ELEPHANT","DOLPHIN","PENGUIN","CHEETAH","GORILLA","FLAMINGO","CROCODILE","KANGAROO","OCTOPUS","GIRAFFE","PLATYPUS","CHAMELEON","WOLVERINE","NARWHAL"] },
  Movies:             { emoji: "🎬", words: ["INCEPTION","AVATAR","GLADIATOR","INTERSTELLAR","PARASITE","GRAVITY","JOKER","AVENGERS","FROZEN","SHREK","TITANIC","JAWS","MATRIX","DUNE"] },
  Food:               { emoji: "🍕", words: ["SPAGHETTI","HAMBURGER","SUSHI","BURRITO","CROISSANT","AVOCADO","DUMPLING","LASAGNA","PANCAKE","WAFFLE","TIRAMISU","QUESADILLA","FALAFEL","RAMEN"] },
  Sports:             { emoji: "⚽", words: ["FOOTBALL","BASKETBALL","VOLLEYBALL","BADMINTON","SWIMMING","MARATHON","GYMNASTICS","WRESTLING","ARCHERY","SKATEBOARD","SNOWBOARD","CRICKET","BASEBALL","TENNIS"] },
  Science:            { emoji: "🔬", words: ["QUANTUM","ELECTRON","MOLECULE","GRAVITY","EVOLUTION","PHOTON","CHROMOSOME","HYPOTHESIS","TELESCOPE","BACTERIA","NEUTRON","ASTEROID","POLYMER","CATALYST"] },
  Geography:          { emoji: "🌍", words: ["HIMALAYA","AMAZON","SAHARA","VOLCANO","GLACIER","ARCHIPELAGO","PENINSULA","EQUATOR","MERIDIAN","CONTINENT","SAVANNA","TUNDRA","CANYON","WATERFALL"] },
  "Tech Brands":      { emoji: "📱", words: ["GOOGLE","AMAZON","TWITTER","SPOTIFY","DISCORD","NETFLIX","SAMSUNG","NINTENDO","YOUTUBE","LINKEDIN","WHATSAPP","DROPBOX","AIRBNB","PAYPAL"] },
};

const ALL_CATEGORIES = Object.keys(WORDS_BY_CATEGORY);
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const VOWELS = ["A","E","I","O","U"];

const DIFFICULTY = {
  Easy:   { maxWrong: 8,  timeLimit: 0,  color: "text-green-400",  bg: "bg-green-500/20 border-green-500/40"  },
  Medium: { maxWrong: 6,  timeLimit: 0,  color: "text-yellow-400", bg: "bg-yellow-500/20 border-yellow-500/40" },
  Hard:   { maxWrong: 4,  timeLimit: 0,  color: "text-red-400",    bg: "bg-red-500/20 border-red-500/40"       },
  Timed:  { maxWrong: 6,  timeLimit: 60, color: "text-cyan-400",   bg: "bg-cyan-500/20 border-cyan-500/40"     },
} as const;
type Difficulty = keyof typeof DIFFICULTY;

const WOTD_IDX = new Date().getDate() % 14;
function getWordOfDay() {
  const all = Object.entries(WORDS_BY_CATEGORY).flatMap(([cat, { words }]) => words.map(w => ({ word: w, category: cat })));
  return all[WOTD_IDX % all.length];
}
function pickWord(cat: string) {
  const words = WORDS_BY_CATEGORY[cat]?.words ?? WORDS_BY_CATEGORY.Programming.words;
  return words[Math.floor(Math.random() * words.length)];
}
function calcScore(wrong: number, timeLeft: number, diff: Difficulty): number {
  const base = 100, diffBonus = diff === "Hard" ? 60 : diff === "Timed" ? 50 : diff === "Medium" ? 25 : 0;
  return Math.max(0, base - wrong * 12 + diffBonus + (diff === "Timed" ? Math.round(timeLeft * 1.5) : 0) + (wrong === 0 ? 50 : 0));
}

interface Powerups { extraLife: boolean; revealVowel: boolean; skipLetter: boolean }
interface GameState {
  word: string; category: string;
  guessed: Set<string>; wrong: string[];
  status: "playing" | "won" | "lost";
  startTime: number; hintsUsed: number;
}

function initGame(cat: string, wotd?: { word: string; category: string }): GameState {
  const chosen = wotd ?? { word: pickWord(cat), category: cat };
  return { word: chosen.word, category: chosen.category, guessed: new Set(), wrong: [], status: "playing", startTime: Date.now(), hintsUsed: 0 };
}

export function GamePage() {
  const { currentPlayer, recordGame } = useGame();
  const [category, setCategory] = useState("Programming");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [customMode, setCustomMode] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [customCategory, setCustomCategory] = useState("Custom");
  const [isWotd, setIsWotd] = useState(false);
  const [game, setGame] = useState<GameState>(() => initGame("Programming"));
  const [shake, setShake] = useState(false);
  const [lastGuess, setLastGuess] = useState<{ letter: string; correct: boolean } | null>(null);
  const [muted, setMuted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [confetti, setConfetti] = useState(false);
  const [powerups, setPowerups] = useState<Powerups>({ extraLife: true, revealVowel: true, skipLetter: true });
  const [showCustomModal, setShowCustomModal] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cfg = DIFFICULTY[difficulty];
  const maxWrong = cfg.maxWrong + (powerups.extraLife ? 0 : 0); // tracked separately
  const wrongCount = game.wrong.length;
  const displayWord = game.word.split("").map(l => game.guessed.has(l) ? l : "_");
  const isWon = game.status === "won";
  const isLost = game.status === "lost";
  const isDone = isWon || isLost;
  const revealedCount = displayWord.filter(c => c !== "_").length;
  const progress = game.word.length > 0 ? Math.round(revealedCount / game.word.length * 100) : 0;

  // Timer
  useEffect(() => {
    if (difficulty !== "Timed" || isDone) { if (timerRef.current) clearInterval(timerRef.current); return; }
    setTimeLeft(60);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current!); setGame(p => p.status === "playing" ? { ...p, status: "lost" } : p); return 0; }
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
      const g = new Set(prev.guessed).add(letter);
      const w = isCorrect ? prev.wrong : [...prev.wrong, letter];
      const allDone = prev.word.split("").every(l => g.has(l));
      return { ...prev, guessed: g, wrong: w, status: allDone ? "won" : w.length >= maxWrong ? "lost" : "playing" };
    });
    setLastGuess({ letter, correct: isCorrect });
    if (isCorrect) { if (!muted) playCorrect(); }
    else { if (!muted) playWrong(); setShake(true); setTimeout(() => setShake(false), 400); }
  }, [game.word, game.guessed, isDone, muted, maxWrong]);

  // Power-ups
  const useExtraLife = () => {
    if (!powerups.extraLife || isDone || wrongCount === 0) return;
    setPowerups(p => ({ ...p, extraLife: false }));
    setGame(prev => ({ ...prev, wrong: prev.wrong.slice(0, -1), status: "playing" }));
  };
  const useRevealVowel = () => {
    if (!powerups.revealVowel || isDone) return;
    const hidden = VOWELS.filter(v => game.word.includes(v) && !game.guessed.has(v));
    if (hidden.length === 0) return;
    setPowerups(p => ({ ...p, revealVowel: false }));
    handleGuess(hidden[Math.floor(Math.random() * hidden.length)]);
  };
  const useSkipLetter = () => {
    if (!powerups.skipLetter || isDone) return;
    const unrevealed = game.word.split("").filter(l => !game.guessed.has(l) && !VOWELS.includes(l));
    if (unrevealed.length === 0) return;
    setPowerups(p => ({ ...p, skipLetter: false }));
    const letter = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    setGame(prev => { const g = new Set(prev.guessed).add(letter); const allDone = prev.word.split("").every(l => g.has(l)); return { ...prev, guessed: g, status: allDone ? "won" : prev.status }; });
  };
  const useHint = () => {
    if (isDone || game.hintsUsed >= 2) return;
    const unrevealed = game.word.split("").filter(l => !game.guessed.has(l));
    if (!unrevealed.length) return;
    setGame(p => ({ ...p, hintsUsed: p.hintsUsed + 1 }));
    handleGuess(unrevealed[Math.floor(Math.random() * unrevealed.length)]);
  };

  useEffect(() => {
    if (isDone && currentPlayer) {
      if (timerRef.current) clearInterval(timerRef.current);
      const dur = Math.round((Date.now() - game.startTime) / 1000);
      const sc = isWon ? calcScore(wrongCount, timeLeft, difficulty) : 0;
      setFinalScore(sc);
      recordGame({ playerId: currentPlayer.id, word: game.word, result: isWon ? "win" : "loss", wrongGuesses: wrongCount, category: game.category, duration: dur });
      if (!muted) setTimeout(() => { isWon ? playWin() : playLose(); }, 100);
      if (isWon) { setConfetti(true); setTimeout(() => setConfetti(false), 5000); }
    }
  }, [isDone]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { const l = e.key.toUpperCase(); if (ALPHABET.includes(l)) handleGuess(l); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [handleGuess]);

  const startNew = (opts?: { cat?: string; diff?: Difficulty; wotd?: boolean; custom?: string; customCat?: string }) => {
    const cat = opts?.cat ?? category;
    const diff = opts?.diff ?? difficulty;
    const wotd = opts?.wotd ?? false;
    let g: GameState;
    if (opts?.custom) {
      g = initGame(opts.customCat ?? "Custom", { word: opts.custom.toUpperCase(), category: opts.customCat ?? "Custom" });
    } else {
      g = initGame(cat, wotd ? getWordOfDay() : undefined);
    }
    setCategory(cat); setDifficulty(diff); setIsWotd(wotd);
    setGame(g); setLastGuess(null); setShake(false); setFinalScore(null);
    setConfetti(false); setPowerups({ extraLife: true, revealVowel: true, skipLetter: true });
    if (diff === "Timed") setTimeLeft(60);
  };

  const handleCustomStart = () => {
    if (!customInput.trim() || customInput.trim().length < 2) return;
    startNew({ custom: customInput.trim(), customCat: customCategory });
    setCustomMode(false); setCustomInput(""); setShowCustomModal(false);
  };

  const wotd = getWordOfDay();
  const catEmoji = WORDS_BY_CATEGORY[game.category]?.emoji ?? "🎮";

  return (
    <div className="p-5 space-y-4 max-w-4xl mx-auto">
      <Confetti active={confetti} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">🎮 Hangman</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {currentPlayer?.avatar} <span className="text-primary font-semibold">{currentPlayer?.name}</span>
            {" · "}🏆 {currentPlayer?.wins}W · 🔥 {currentPlayer?.currentStreak}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Difficulty tabs */}
          <div className="flex rounded-xl overflow-hidden border border-input bg-card text-xs font-semibold">
            {(Object.keys(DIFFICULTY) as Difficulty[]).map(d => (
              <button key={d} onClick={() => startNew({ diff: d })}
                className={`px-3 py-2 transition-all ${difficulty === d ? `${DIFFICULTY[d].bg} ${DIFFICULTY[d].color}` : "text-muted-foreground hover:text-foreground"}`}>
                {d}
              </button>
            ))}
          </div>
          {/* Category */}
          <select value={category} onChange={e => startNew({ cat: e.target.value })}
            className="px-3 py-2 rounded-xl bg-card border border-input text-foreground text-sm focus:outline-none focus:border-primary">
            {ALL_CATEGORIES.map(c => <option key={c} value={c}>{WORDS_BY_CATEGORY[c].emoji} {c}</option>)}
          </select>
          {/* WotD */}
          <button onClick={() => startNew({ wotd: true })} title="Word of the Day"
            className={`px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${isWotd ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-card border-input text-muted-foreground hover:text-amber-400"}`}>
            ☀️ WotD
          </button>
          {/* Custom Word */}
          <button onClick={() => setShowCustomModal(true)}
            className="px-3 py-2 rounded-xl text-sm font-semibold border bg-card border-input text-muted-foreground hover:text-primary hover:border-primary/40 transition-all">
            ✏️ Custom
          </button>
          {/* Mute */}
          <button onClick={() => setMuted(m => !m)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center text-base border transition-all ${muted ? "bg-muted border-border text-muted-foreground" : "bg-primary/10 border-primary/30 text-primary"}`}>
            {muted ? "🔇" : "🔊"}
          </button>
          <button onClick={() => startNew()} className="px-3 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm hover:bg-primary/20 hover:text-primary transition-all">
            New ↻
          </button>
        </div>
      </div>

      {/* Custom Word Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm border border-primary/30 shadow-2xl mx-4">
            <h3 className="text-lg font-bold text-foreground mb-1">✏️ Custom Word Mode</h3>
            <p className="text-xs text-muted-foreground mb-4">Enter a word for your friend to guess. It will be hidden while you type!</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Secret Word</label>
                <input type="password" value={customInput} onChange={e => setCustomInput(e.target.value.replace(/[^a-zA-Z]/g, ""))}
                  onKeyDown={e => e.key === "Enter" && handleCustomStart()}
                  placeholder="Type word here (hidden)..." maxLength={15} autoFocus
                  className="w-full px-4 py-2.5 rounded-xl bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-all" />
                <div className="text-xs text-muted-foreground mt-1">
                  {customInput.length > 0 ? `${customInput.length} letters` : "Letters only, 2–15 characters"}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Category Label</label>
                <input type="text" value={customCategory} onChange={e => setCustomCategory(e.target.value)}
                  placeholder="e.g. Movies, Food..." maxLength={20}
                  className="w-full px-4 py-2.5 rounded-xl bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-all" />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => { setShowCustomModal(false); setCustomInput(""); }}
                  className="flex-1 py-2 rounded-xl bg-secondary text-secondary-foreground hover:opacity-80 transition-all text-sm">
                  Cancel
                </button>
                <button onClick={handleCustomStart} disabled={customInput.trim().length < 2}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-sm hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                  Start Game →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WotD banner */}
      {isWotd && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-medium">
          ☀️ <strong>Word of the Day</strong> — Category: <span className="text-accent">{wotd.category}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* LEFT */}
        <div className="lg:col-span-2 space-y-4">
          {/* Timer */}
          {difficulty === "Timed" && !isDone && (
            <div className={`rounded-2xl p-3 border text-center ${timeLeft <= 10 ? "bg-red-500/15 border-red-500/40" : "bg-cyan-500/10 border-cyan-500/30"}`}>
              <div className={`text-3xl font-bold font-mono ${timeLeft <= 10 ? "text-red-400" : "text-cyan-400"}`}>
                {String(Math.floor(timeLeft/60)).padStart(2,"0")}:{String(timeLeft%60).padStart(2,"0")}
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 mt-2 overflow-hidden">
                <div className={`h-1.5 rounded-full transition-all ${timeLeft <= 10 ? "bg-red-400" : "bg-cyan-400"}`} style={{ width: `${(timeLeft/60)*100}%` }} />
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
            <p className="text-xs text-muted-foreground mt-1.5">
              {wrongCount === 0 ? "No mistakes yet!" : wrongCount < maxWrong - 1 ? `${maxWrong - wrongCount} chances left` : wrongCount === maxWrong - 1 ? "🚨 Last chance!" : "💀 Game over!"}
            </p>
          </div>

          {/* Word progress bar */}
          <div className="glass-card rounded-2xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Word revealed</span>
              <span className="text-primary font-bold">{revealedCount}/{game.word.length} letters</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Category</span>
              <span className="text-xs font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">{catEmoji} {game.category}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Difficulty</span>
              <span className={`text-xs font-bold ${cfg.color}`}>{difficulty}</span>
            </div>
            {isWon && finalScore !== null && (
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Score</span>
                <span className="text-xs text-yellow-400 font-bold">+{finalScore} pts</span>
              </div>
            )}
          </div>

          {/* Power-ups */}
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-muted-foreground mb-2.5 font-semibold">⚡ Power-ups (one use each)</div>
            <div className="space-y-2">
              <PowerupBtn
                icon="❤️" label="Extra Life" desc="Undo last wrong guess"
                used={!powerups.extraLife} disabled={isDone || wrongCount === 0}
                onClick={useExtraLife}
              />
              <PowerupBtn
                icon="🔤" label="Reveal Vowel" desc="Auto-reveal a hidden vowel"
                used={!powerups.revealVowel} disabled={isDone}
                onClick={useRevealVowel}
              />
              <PowerupBtn
                icon="⏭️" label="Skip Letter" desc="Reveal a random consonant"
                used={!powerups.skipLetter} disabled={isDone}
                onClick={useSkipLetter}
              />
              <PowerupBtn
                icon="💡" label={`Hint (${2 - game.hintsUsed} left)`} desc="Reveal any hidden letter"
                used={game.hintsUsed >= 2} disabled={isDone}
                onClick={useHint}
              />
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

        {/* RIGHT */}
        <div className="lg:col-span-3 space-y-4">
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
              <div className="text-5xl mb-2">{isWon ? "🎉" : "💀"}</div>
              <div className={`text-2xl font-bold mb-1 ${isWon ? "text-green-400" : "text-red-400"}`}>
                {isWon ? "You Won!" : "Game Over!"}
              </div>
              <div className="text-muted-foreground">
                Word: <span className="font-mono font-bold text-foreground text-lg">{game.word}</span>
              </div>
              {isWon && finalScore !== null && (
                <div className="flex justify-center gap-3 my-3 flex-wrap">
                  <div className="px-4 py-2 rounded-xl bg-yellow-400/10 border border-yellow-400/20 text-center">
                    <div className="text-xl font-bold text-yellow-400">+{finalScore}</div>
                    <div className="text-xs text-muted-foreground">Score</div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-center">
                    <div className="text-xl font-bold text-primary">{wrongCount === 0 ? "✨ Perfect" : `${wrongCount} wrong`}</div>
                    <div className="text-xs text-muted-foreground">Guesses</div>
                  </div>
                  {difficulty === "Timed" && (
                    <div className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-center">
                      <div className="text-xl font-bold text-cyan-400">{timeLeft}s</div>
                      <div className="text-xs text-muted-foreground">Remaining</div>
                    </div>
                  )}
                </div>
              )}
              <div className="flex gap-3 mt-2 justify-center flex-wrap">
                {isWon && (
                  <button
                    onClick={() => {
                      const order: Difficulty[] = ["Easy", "Medium", "Hard", "Timed"];
                      const next = order[Math.min(order.indexOf(difficulty) + 1, order.length - 1)];
                      startNew({ diff: next });
                    }}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                  >
                    ▶ Next Level
                    <span className="text-xs opacity-80">
                      {difficulty === "Easy" ? "(Medium)" : difficulty === "Medium" ? "(Hard)" : difficulty === "Hard" ? "(Timed)" : "(Timed)"}
                    </span>
                  </button>
                )}
                <button onClick={() => startNew()}
                  className={`px-6 py-2.5 rounded-xl font-bold hover:scale-105 transition-all shadow-lg ${isWon ? "bg-secondary text-secondary-foreground" : "bg-gradient-to-r from-purple-600 to-cyan-500 text-white"}`}>
                  ↻ Play Again
                </button>
              </div>
            </div>
          )}

          {/* Keyboard */}
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-muted-foreground mb-3">Click a letter or press your keyboard</div>
            <div className="space-y-2">
              {["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"].map(row => (
                <div key={row} className="flex justify-center gap-1.5">
                  {row.split("").map(letter => {
                    const isGuessed = game.guessed.has(letter);
                    const isCorrect = isGuessed && game.word.includes(letter);
                    const isWrong2  = isGuessed && !game.word.includes(letter);
                    const isVowel   = VOWELS.includes(letter);
                    return (
                      <button key={letter} onClick={() => handleGuess(letter)} disabled={isGuessed || isDone}
                        className={`letter-btn w-9 h-10 rounded-xl text-xs font-bold font-mono transition-all border ${
                          isCorrect ? "bg-green-500/20 text-green-400 border-green-500/40 cursor-default" :
                          isWrong2  ? "bg-red-500/10 text-red-400/40 border-red-500/20 cursor-default opacity-40" :
                          isDone    ? "bg-muted text-muted-foreground border-border cursor-default opacity-50" :
                          isVowel   ? "bg-card text-cyan-400/80 border-cyan-400/20 hover:bg-cyan-500/20 hover:border-cyan-400 cursor-pointer" :
                          "bg-card text-foreground border-input hover:bg-primary hover:text-white hover:border-primary cursor-pointer"
                        }`}>
                        {letter}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-3 text-xs text-muted-foreground justify-center">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400/60 inline-block"></span> Vowel</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block"></span> Correct</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block"></span> Wrong</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PowerupBtn({ icon, label, desc, used, disabled, onClick }: {
  icon: string; label: string; desc: string; used: boolean; disabled: boolean; onClick: () => void;
}) {
  return (
    <button onClick={onClick} disabled={used || disabled}
      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-all text-left ${
        used ? "opacity-40 cursor-not-allowed border-border bg-muted/20" :
        disabled ? "opacity-50 cursor-not-allowed border-border bg-muted/20" :
        "border-primary/30 bg-primary/5 hover:bg-primary/15 hover:border-primary/50 cursor-pointer"
      }`}>
      <span className="text-xl w-7 text-center flex-shrink-0">{used ? "✓" : icon}</span>
      <div className="min-w-0">
        <div className={`text-xs font-semibold ${used ? "text-muted-foreground line-through" : "text-foreground"}`}>{label}</div>
        <div className="text-[10px] text-muted-foreground truncate">{desc}</div>
      </div>
    </button>
  );
}

function HangmanSVG({ wrongCount, maxWrong }: { wrongCount: number; maxWrong: number }) {
  const ratio = maxWrong > 0 ? wrongCount / maxWrong : 0;
  const col = ratio >= 1 ? "#ef4444" : ratio >= 0.6 ? "#f97316" : ratio >= 0.3 ? "#eab308" : "#a855f7";
  const steps = Math.round((wrongCount / maxWrong) * 6);
  return (
    <svg viewBox="0 0 160 180" className="w-40 h-40" style={{ filter: "drop-shadow(0 0 8px rgba(147,51,234,0.4))" }}>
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
      {steps >= 6 && <>
        <line x1="104" y1="41" x2="108" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
        <line x1="108" y1="41" x2="104" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
        <line x1="112" y1="41" x2="116" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
        <line x1="116" y1="41" x2="112" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
      </>}
    </svg>
  );
}
