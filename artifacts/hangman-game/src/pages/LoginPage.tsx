import { useState } from "react";
import { useGame } from "@/context/GameContext";

interface LoginPageProps {
  onLogin: () => void;
}

const AVATARS = [
  "🦁","🐯","🦊","🐺","🦝","🐸",
  "🦄","🐉","🦋","🐙","🦖","🤖",
  "🧙","🥷","👾","🦸","🐼","🦩",
  "🐬","🦅","🌟","⚡","🎭","🎯",
];

const FEATURES = [
  { icon: "🗺️", title: "40-Level Campaign", desc: "Simple → Medium → Hard → Timed" },
  { icon: "⚡", title: "Power-ups", desc: "Extra life, reveal vowel & more" },
  { icon: "🏅", title: "15 Achievements", desc: "Unlock badges as you master words" },
  { icon: "🎊", title: "Confetti Wins", desc: "Celebrate every victory in style" },
  { icon: "📱", title: "8 Categories", desc: "Movies, Science, Tech & more" },
  { icon: "✏️", title: "Custom Words", desc: "Challenge your friends with your word" },
];

export function LoginPage({ onLogin }: LoginPageProps) {
  const { players, addPlayer, setCurrentPlayer } = useGame();
  const [tab, setTab] = useState<"existing" | "new">(players.length === 0 ? "new" : "existing");
  const [newName, setNewName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [selectedId, setSelectedId] = useState<string | null>(players[0]?.id ?? null);
  const [error, setError] = useState("");
  const [animating, setAnimating] = useState(false);

  const doLogin = (playerId: string) => {
    setAnimating(true);
    localStorage.setItem("hangman_player_id", playerId);
    setTimeout(onLogin, 500);
  };

  const handleExistingLogin = () => {
    if (!selectedId) { setError("Please select a player."); return; }
    const p = players.find(p => p.id === selectedId);
    if (!p) return;
    setCurrentPlayer(p);
    doLogin(p.id);
  };

  const handleNewLogin = () => {
    if (!newName.trim()) { setError("Please enter a name."); return; }
    if (newName.trim().length < 2) { setError("Name must be at least 2 characters."); return; }
    const p = addPlayer(newName.trim(), selectedAvatar);
    setCurrentPlayer(p);
    doLogin(p.id);
  };

  return (
    <div className="min-h-screen bg-background flex overflow-hidden relative">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] rounded-full bg-purple-600/10 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[45vw] h-[45vw] rounded-full bg-cyan-500/10 blur-[110px]" />
        <div className="absolute top-[50%] left-[30%] w-[25vw] h-[25vw] rounded-full bg-indigo-600/8 blur-[80px]" />
      </div>
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]" style={{
        backgroundImage: "linear-gradient(rgba(147,51,234,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(147,51,234,0.6) 1px, transparent 1px)",
        backgroundSize: "44px 44px",
      }} />

      {/* LEFT — Hero */}
      <div className="hidden lg:flex flex-col justify-center px-16 w-[55%] relative z-10">
        {/* Logo + Title */}
        <div className="flex items-center gap-5 mb-8">
          <div className="relative">
            <img src="/logo.svg" alt="HangmanPro" className="w-20 h-20 rounded-2xl shadow-2xl"
              style={{ filter: "drop-shadow(0 0 28px rgba(147,51,234,0.8))" }} />
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-purple-600/30 to-cyan-400/20 blur-lg -z-10" />
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tight">
              Hangman<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Pro</span>
            </h1>
            <p className="text-muted-foreground mt-1">by CodeAlpha Python Internship · Task 1</p>
          </div>
        </div>

        <p className="text-xl text-foreground/80 mb-10 leading-relaxed max-w-lg">
          A <span className="text-purple-400 font-semibold">full-featured</span> word-guessing game with a 40-level campaign,
          power-ups, achievements, and an interactive Python reference.
        </p>

        {/* Feature grid */}
        <div className="grid grid-cols-2 gap-3 max-w-lg">
          {FEATURES.map(f => (
            <div key={f.title} className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/8 hover:border-primary/30 hover:bg-primary/5 transition-all">
              <span className="text-2xl flex-shrink-0">{f.icon}</span>
              <div>
                <div className="text-sm font-semibold text-foreground">{f.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tech stack badge */}
        <div className="flex items-center gap-3 mt-10">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="flex gap-2 flex-wrap">
            {["React","TypeScript","Tailwind","Vite"].map(t => (
              <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-card border border-border text-muted-foreground">{t}</span>
            ))}
          </div>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-border to-transparent" />
        </div>
      </div>

      {/* RIGHT — Login form */}
      <div className="flex-1 lg:w-[45%] flex items-center justify-center p-6 relative z-10">
        <div className={`w-full max-w-sm transition-all duration-500 ${animating ? "scale-95 opacity-0" : "scale-100 opacity-100"}`}>
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <img src="/logo.svg" alt="HangmanPro" className="w-16 h-16 rounded-2xl mx-auto mb-3 shadow-2xl"
              style={{ filter: "drop-shadow(0 0 20px rgba(147,51,234,0.7))" }} />
            <h1 className="text-3xl font-black">
              Hangman<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Pro</span>
            </h1>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-white/10 shadow-2xl">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-foreground">
                {players.length === 0 ? "Create your profile" : "Welcome back!"}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {players.length === 0 ? "Set up your player to start your journey" : "Select your profile or create a new one"}
              </p>
            </div>

            {/* Tabs */}
            {players.length > 0 && (
              <div className="flex rounded-xl bg-muted p-1 mb-5">
                {(["existing", "new"] as const).map(t => (
                  <button key={t} onClick={() => { setTab(t); setError(""); }}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                      tab === t ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                    }`}>
                    {t === "existing" ? "👤 My Profile" : "✨ New"}
                  </button>
                ))}
              </div>
            )}

            {/* Existing players */}
            {tab === "existing" && players.length > 0 && (
              <div className="space-y-3">
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {players.map(p => {
                    const winRate = p.totalGames > 0 ? Math.round(p.wins / p.totalGames * 100) : 0;
                    const isSel = selectedId === p.id;
                    return (
                      <button key={p.id} onClick={() => setSelectedId(p.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                          isSel ? "border-primary bg-primary/10 shadow-[0_0_16px_rgba(147,51,234,0.2)]" : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
                        }`}>
                        <span className="text-3xl">{p.avatar}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-foreground">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{p.wins}W · {p.losses}L · {winRate}% win rate</div>
                        </div>
                        {p.currentStreak > 0 && <span className="text-xs text-orange-400 font-semibold flex-shrink-0">🔥{p.currentStreak}</span>}
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSel ? "border-primary bg-primary" : "border-muted-foreground/30"}`}>
                          {isSel && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {error && <p className="text-red-400 text-xs">{error}</p>}
                <button onClick={handleExistingLogin} disabled={!selectedId}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                  Continue as {players.find(p => p.id === selectedId)?.name ?? "…"} →
                </button>
              </div>
            )}

            {/* New player */}
            {(tab === "new" || players.length === 0) && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Your Name</label>
                  <input type="text" value={newName}
                    onChange={e => { setNewName(e.target.value); setError(""); }}
                    onKeyDown={e => e.key === "Enter" && handleNewLogin()}
                    placeholder="Enter your name..." maxLength={20} autoFocus
                    className="w-full px-4 py-2.5 rounded-xl bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
                  {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground mb-2 font-medium">Choose Avatar</label>
                  <div className="grid grid-cols-8 gap-1.5">
                    {AVATARS.map(av => (
                      <button key={av} onClick={() => setSelectedAvatar(av)}
                        className={`w-full aspect-square rounded-xl text-lg flex items-center justify-center transition-all border ${
                          selectedAvatar === av
                            ? "bg-primary/20 border-primary shadow-[0_0_10px_rgba(147,51,234,0.3)] scale-110"
                            : "bg-card border-input hover:bg-primary/10 hover:border-primary/40"
                        }`}>
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                {newName.trim().length >= 1 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-primary/10 to-cyan-500/5 border border-primary/20">
                    <span className="text-3xl">{selectedAvatar}</span>
                    <div>
                      <div className="font-bold text-foreground">{newName}</div>
                      <div className="text-xs text-muted-foreground">Ready to start Campaign Level 1!</div>
                    </div>
                  </div>
                )}

                <button onClick={handleNewLogin} disabled={!newName.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                  🚀 Start Playing
                </button>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground mt-5">
            CodeAlpha Python Internship · Task 1 — HangmanPro
          </p>
        </div>
      </div>
    </div>
  );
}
