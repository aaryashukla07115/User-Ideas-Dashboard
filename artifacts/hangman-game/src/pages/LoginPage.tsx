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
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-500/10 blur-[100px]" />
      </div>
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]" style={{
        backgroundImage: "linear-gradient(rgba(147,51,234,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(147,51,234,0.6) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      <div className={`relative z-10 w-full max-w-md transition-all duration-500 ${animating ? "scale-95 opacity-0" : "scale-100 opacity-100"}`}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <img src="/logo.svg" alt="HangmanPro" className="w-20 h-20 rounded-2xl shadow-2xl"
                style={{ filter: "drop-shadow(0 0 24px rgba(147,51,234,0.7))" }} />
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-400 opacity-20 blur-md -z-10" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">
            Hangman<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Pro</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">Guess words · Climb the leaderboard · Unlock achievements</p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-6 border border-white/10 shadow-2xl">
          {/* Tabs */}
          {players.length > 0 && (
            <div className="flex rounded-xl bg-muted p-1 mb-6">
              {(["existing", "new"] as const).map(t => (
                <button key={t} onClick={() => { setTab(t); setError(""); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                    tab === t ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                  }`}>
                  {t === "existing" ? "👤 My Profile" : "✨ New Profile"}
                </button>
              ))}
            </div>
          )}

          {/* Existing players */}
          {tab === "existing" && players.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground mb-2">Choose your profile to continue</p>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {players.map(p => {
                  const winRate = p.totalGames > 0 ? Math.round(p.wins / p.totalGames * 100) : 0;
                  const isSel = selectedId === p.id;
                  return (
                    <button key={p.id} onClick={() => setSelectedId(p.id)}
                      className={`w-full flex items-center gap-4 p-3.5 rounded-xl border transition-all text-left ${
                        isSel ? "border-primary bg-primary/10 shadow-[0_0_16px_rgba(147,51,234,0.2)]" : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
                      }`}>
                      <span className="text-3xl">{p.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-foreground">{p.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{p.wins}W · {p.losses}L · {winRate}% win rate</div>
                      </div>
                      {p.currentStreak > 0 && <span className="text-xs text-orange-400 font-semibold">🔥 {p.currentStreak}</span>}
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSel ? "border-primary bg-primary" : "border-muted-foreground/30"}`}>
                        {isSel && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
              {error && <p className="text-red-400 text-xs">{error}</p>}
              <button onClick={handleExistingLogin} disabled={!selectedId}
                className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                Continue as {players.find(p => p.id === selectedId)?.name ?? "…"} →
              </button>
            </div>
          )}

          {/* New player */}
          {(tab === "new" || players.length === 0) && (
            <div className="space-y-4">
              {players.length === 0 && (
                <div className="text-center pb-2">
                  <p className="text-sm font-medium text-foreground">Welcome! Create your profile to start</p>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-sm text-muted-foreground mb-1.5">Your Name</label>
                <input type="text" value={newName}
                  onChange={e => { setNewName(e.target.value); setError(""); }}
                  onKeyDown={e => e.key === "Enter" && handleNewLogin()}
                  placeholder="Enter your name..." maxLength={20} autoFocus
                  className="w-full px-4 py-3 rounded-xl bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
                {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
              </div>

              {/* Avatar picker */}
              <div>
                <label className="block text-sm text-muted-foreground mb-2">Choose Avatar</label>
                <div className="grid grid-cols-8 gap-1.5">
                  {AVATARS.map(av => (
                    <button key={av} onClick={() => setSelectedAvatar(av)}
                      className={`w-full aspect-square rounded-xl text-xl flex items-center justify-center transition-all border ${
                        selectedAvatar === av
                          ? "bg-primary/20 border-primary shadow-[0_0_10px_rgba(147,51,234,0.3)] scale-110"
                          : "bg-card border-input hover:bg-primary/10 hover:border-primary/40"
                      }`}>
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              {newName.trim().length >= 1 && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <span className="text-3xl">{selectedAvatar}</span>
                  <div>
                    <div className="font-semibold text-foreground">{newName}</div>
                    <div className="text-xs text-muted-foreground">New player · Ready to play!</div>
                  </div>
                </div>
              )}

              <button onClick={handleNewLogin} disabled={!newName.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                Start Playing →
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          CodeAlpha Python Internship — Task 1 · HangmanPro
        </p>
      </div>
    </div>
  );
}
