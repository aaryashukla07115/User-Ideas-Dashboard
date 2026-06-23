import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useGame } from "@/context/GameContext";
import { playCorrect, playWrong, playWin, playLose, playKeyClick } from "@/lib/sounds";

const WORDS_BY_CATEGORY: Record<string, string[]> = {
  Programming: ["PYTHON", "VARIABLE", "FUNCTION", "ALGORITHM", "DEBUGGING", "COMPILER", "ITERATOR", "RECURSION", "BOOLEAN", "INTEGER"],
  Animals: ["ELEPHANT", "DOLPHIN", "PENGUIN", "CHEETAH", "GORILLA", "FLAMINGO", "CROCODILE", "KANGAROO", "OCTOPUS", "GIRAFFE"],
  Countries: ["BRAZIL", "FRANCE", "GERMANY", "AUSTRALIA", "MEXICO", "JAPAN", "CANADA", "EGYPT", "INDIA", "NORWAY"],
  "Computer Science": ["NETWORK", "DATABASE", "INTERFACE", "PROTOCOL", "FRAMEWORK", "HARDWARE", "SOFTWARE", "ENCRYPTION", "BANDWIDTH", "COMPILER"],
  Games: ["HANGMAN", "CHESS", "PUZZLE", "ARCADE", "DUNGEON", "WARRIOR", "QUEST", "WIZARD", "DRAGON", "STRATEGY"],
};

const ALL_CATEGORIES = Object.keys(WORDS_BY_CATEGORY);
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_WRONG = 6;

function pickWord(category: string): string {
  const words = WORDS_BY_CATEGORY[category] ?? WORDS_BY_CATEGORY["Programming"];
  return words[Math.floor(Math.random() * words.length)];
}

interface GameState {
  word: string;
  category: string;
  guessed: Set<string>;
  wrong: string[];
  status: "idle" | "playing" | "won" | "lost";
  startTime: number;
}

function initGame(category: string): GameState {
  return {
    word: pickWord(category),
    category,
    guessed: new Set(),
    wrong: [],
    status: "playing",
    startTime: Date.now(),
  };
}

export function GamePage() {
  const [, navigate] = useLocation();
  const { currentPlayer, recordGame } = useGame();
  const [category, setCategory] = useState("Programming");
  const [game, setGame] = useState<GameState>(() => initGame("Programming"));
  const [shake, setShake] = useState(false);
  const [lastGuess, setLastGuess] = useState<{ letter: string; correct: boolean } | null>(null);
  const [muted, setMuted] = useState(false);

  const wrongCount = game.wrong.length;
  const displayWord = game.word.split("").map(l => (game.guessed.has(l) ? l : "_"));
  const isWon = game.status === "won";
  const isLost = game.status === "lost";
  const isDone = isWon || isLost;

  const handleGuess = useCallback((letter: string) => {
    if (isDone || game.guessed.has(letter)) return;

    if (!muted) playKeyClick();

    const isCorrect = game.word.includes(letter);

    setGame(prev => {
      const newGuessed = new Set(prev.guessed).add(letter);
      const newWrong = isCorrect ? prev.wrong : [...prev.wrong, letter];
      const allRevealed = prev.word.split("").every(l => newGuessed.has(l));
      const newStatus = allRevealed ? "won" : newWrong.length >= MAX_WRONG ? "lost" : "playing";
      return { ...prev, guessed: newGuessed, wrong: newWrong, status: newStatus };
    });

    setLastGuess({ letter, correct: isCorrect });

    if (isCorrect) {
      if (!muted) playCorrect();
    } else {
      if (!muted) playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 400);
    }
  }, [game.word, game.guessed, isDone, muted]);

  useEffect(() => {
    if (isDone && currentPlayer) {
      const duration = Math.round((Date.now() - game.startTime) / 1000);
      recordGame({
        playerId: currentPlayer.id,
        word: game.word,
        result: isWon ? "win" : "loss",
        wrongGuesses: wrongCount,
        category: game.category,
        duration,
      });
      if (!muted) {
        setTimeout(() => { isWon ? playWin() : playLose(); }, 100);
      }
    }
  }, [isDone]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const letter = e.key.toUpperCase();
      if (ALPHABET.includes(letter)) handleGuess(letter);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleGuess]);

  const startNew = (cat?: string) => {
    const c = cat ?? category;
    setCategory(c);
    setGame(initGame(c));
    setLastGuess(null);
    setShake(false);
  };

  const hint = getHint(game.category);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">🎮 Hangman</h1>
          <p className="text-muted-foreground mt-0.5">
            Playing as <span className="text-primary font-semibold">{currentPlayer?.avatar} {currentPlayer?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={category}
            onChange={e => startNew(e.target.value)}
            className="px-3 py-2 rounded-xl bg-card border border-input text-foreground text-sm focus:outline-none focus:border-primary"
          >
            {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            onClick={() => setMuted(m => !m)}
            title={muted ? "Unmute sounds" : "Mute sounds"}
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all border ${
              muted
                ? "bg-muted/50 border-border text-muted-foreground"
                : "bg-primary/10 border-primary/30 text-primary hover:bg-primary/20"
            }`}
          >
            {muted ? "🔇" : "🔊"}
          </button>
          <button
            onClick={() => startNew()}
            className="px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-primary/20 hover:text-primary transition-all"
          >
            New Game
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Hangman SVG + Stats */}
        <div className="lg:col-span-2 space-y-4">
          <div className={`glass-card rounded-2xl p-6 flex flex-col items-center ${shake ? "shake" : ""}`}>
            <HangmanSVG wrongCount={wrongCount} />
            <div className="mt-4 flex gap-2">
              {Array.from({ length: MAX_WRONG }, (_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all ${
                    i < wrongCount ? "bg-red-500 scale-110" : "bg-muted border border-muted-foreground/20"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {wrongCount === 0 ? "No mistakes yet!" :
               wrongCount < 3 ? `${wrongCount} wrong guess${wrongCount > 1 ? "es" : ""}` :
               wrongCount < 5 ? `⚠️ ${MAX_WRONG - wrongCount} chances left!` :
               wrongCount === 5 ? "🚨 Last chance!" :
               "💀 Game over!"}
            </p>
          </div>

          {/* Category & Hint */}
          <div className="glass-card rounded-2xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">Category</span>
              <span className="text-xs font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">{game.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">Letters</span>
              <span className="text-xs font-mono text-primary font-bold">{game.word.length} letters</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-muted-foreground">Hint</span>
              <span className="text-xs text-muted-foreground italic">{hint}</span>
            </div>
          </div>

          {/* Wrong letters */}
          {game.wrong.length > 0 && (
            <div className="glass-card rounded-2xl p-4">
              <div className="text-xs text-muted-foreground mb-2">Wrong guesses</div>
              <div className="flex flex-wrap gap-1.5">
                {game.wrong.map(l => (
                  <span key={l} className="px-2.5 py-1 rounded-lg bg-red-500/20 text-red-400 font-mono font-bold text-sm border border-red-500/30">
                    {l}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Word + Keyboard */}
        <div className="lg:col-span-3 space-y-6">
          {/* Word display */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex justify-center flex-wrap gap-3 mb-4">
              {displayWord.map((ch, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <span
                    className={`text-2xl font-bold font-mono w-9 text-center transition-all ${
                      ch !== "_"
                        ? "text-primary pop-in"
                        : "text-transparent"
                    }`}
                  >
                    {ch !== "_" ? ch : "?"}
                  </span>
                  <div className={`h-0.5 w-9 rounded-full ${ch !== "_" ? "bg-primary" : "bg-muted-foreground/40"}`} />
                </div>
              ))}
            </div>
            {lastGuess && !isDone && (
              <div className={`text-center text-sm font-medium mt-2 ${lastGuess.correct ? "text-green-400" : "text-red-400"}`}>
                {lastGuess.correct ? `✅ "${lastGuess.letter}" is in the word!` : `❌ "${lastGuess.letter}" is not in the word`}
              </div>
            )}
          </div>

          {/* Result Banner */}
          {isDone && (
            <div className={`rounded-2xl p-5 text-center border ${
              isWon
                ? "bg-green-500/10 border-green-500/30"
                : "bg-red-500/10 border-red-500/30"
            }`}>
              <div className="text-4xl mb-2 float">{isWon ? "🎉" : "💀"}</div>
              <div className={`text-2xl font-bold mb-1 ${isWon ? "text-green-400" : "text-red-400"}`}>
                {isWon ? "You Won!" : "Game Over!"}
              </div>
              <div className="text-muted-foreground mb-1">
                The word was: <span className="font-mono font-bold text-foreground text-lg">{game.word}</span>
              </div>
              {isWon && (
                <div className="text-sm text-green-400/80">
                  {wrongCount === 0 ? "Perfect! No wrong guesses!" : `${wrongCount} wrong guess${wrongCount > 1 ? "es" : ""}`}
                </div>
              )}
              <button
                onClick={() => startNew()}
                className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-105 transition-all shadow-lg"
              >
                Play Again
              </button>
            </div>
          )}

          {/* Keyboard */}
          <div className="glass-card rounded-2xl p-5">
            <div className="text-xs text-muted-foreground mb-3">
              Click a letter or press your keyboard
            </div>
            <div className="space-y-2">
              {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map(row => (
                <div key={row} className="flex justify-center gap-1.5">
                  {row.split("").map(letter => {
                    const isGuessed = game.guessed.has(letter);
                    const isCorrect = isGuessed && game.word.includes(letter);
                    const isWrong = isGuessed && !game.word.includes(letter);
                    return (
                      <button
                        key={letter}
                        onClick={() => handleGuess(letter)}
                        disabled={isGuessed || isDone}
                        className={`letter-btn w-10 h-11 rounded-xl text-sm font-bold font-mono transition-all border ${
                          isCorrect
                            ? "bg-green-500/20 text-green-400 border-green-500/40 cursor-default"
                            : isWrong
                            ? "bg-red-500/10 text-red-400/40 border-red-500/20 cursor-default opacity-50"
                            : isDone
                            ? "bg-muted text-muted-foreground border-border cursor-default opacity-50"
                            : "bg-card text-foreground border-input hover:bg-primary hover:text-white hover:border-primary cursor-pointer"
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

function getHint(category: string): string {
  const hints: Record<string, string> = {
    Programming: "Related to coding",
    Animals: "Living creature",
    Countries: "A nation",
    "Computer Science": "Tech concept",
    Games: "Play time!",
  };
  return hints[category] ?? "Good luck!";
}

function HangmanSVG({ wrongCount }: { wrongCount: number }) {
  return (
    <svg
      viewBox="0 0 160 180"
      className="w-48 h-48 hangman-glow"
      style={{ filter: "drop-shadow(0 0 8px rgba(147,51,234,0.4))" }}
    >
      {/* Gallows */}
      <line x1="20" y1="170" x2="140" y2="170" stroke="#6b21a8" strokeWidth="4" strokeLinecap="round" />
      <line x1="60" y1="170" x2="60" y2="10" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
      <line x1="60" y1="10" x2="110" y2="10" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
      <line x1="110" y1="10" x2="110" y2="30" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />

      {/* Head */}
      {wrongCount >= 1 && (
        <circle cx="110" cy="45" r="15" stroke={wrongCount >= 6 ? "#ef4444" : "#a855f7"} strokeWidth="3" fill="none" />
      )}
      {/* Body */}
      {wrongCount >= 2 && (
        <line x1="110" y1="60" x2="110" y2="110" stroke={wrongCount >= 6 ? "#ef4444" : "#a855f7"} strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Left arm */}
      {wrongCount >= 3 && (
        <line x1="110" y1="75" x2="85" y2="95" stroke={wrongCount >= 6 ? "#ef4444" : "#a855f7"} strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Right arm */}
      {wrongCount >= 4 && (
        <line x1="110" y1="75" x2="135" y2="95" stroke={wrongCount >= 6 ? "#ef4444" : "#a855f7"} strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Left leg */}
      {wrongCount >= 5 && (
        <line x1="110" y1="110" x2="85" y2="140" stroke={wrongCount >= 6 ? "#ef4444" : "#a855f7"} strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Right leg */}
      {wrongCount >= 6 && (
        <line x1="110" y1="110" x2="135" y2="140" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Eyes (when dead) */}
      {wrongCount >= 6 && (
        <>
          <line x1="104" y1="41" x2="108" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
          <line x1="108" y1="41" x2="104" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
          <line x1="112" y1="41" x2="116" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
          <line x1="116" y1="41" x2="112" y2="45" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
