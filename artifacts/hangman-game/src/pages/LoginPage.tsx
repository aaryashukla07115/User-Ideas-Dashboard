import { useState } from "react";
import { useGame } from "@/context/GameContext";

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { players, addPlayer, setCurrentPlayer } = useGame();
  const [tab, setTab] = useState<"existing" | "new">("existing");
  const [newName, setNewName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(players[0]?.id ?? null);
  const [error, setError] = useState("");
  const [animating, setAnimating] = useState(false);

  const handleSelect = (id: string) => setSelectedId(id);

  const doLogin = (playerId: string, playerName: string) => {
    setAnimating(true);
    localStorage.setItem("hangman_player_id", playerId);
    setTimeout(onLogin, 600);
  };

  const handleExistingLogin = () => {
    if (!selectedId) { setError("Please select a player."); return; }
    const p = players.find(p => p.id === selectedId);
    if (!p) return;
    setCurrentPlayer(p);
    doLogin(p.id, p.name);
  };

  const handleNewLogin = () => {
    if (!newName.trim()) { setError("Please enter a name."); return; }
    if (newName.trim().length < 2) { setError("Name must be at least 2 characters."); return; }
    const p = addPlayer(newName.trim());
    setCurrentPlayer(p);
    doLogin(p.id, p.name);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-500/10 blur-[100px]" />
        <div className="absolute top-[40%] left-[40%] w-[30vw] h-[30vw] rounded-full bg-purple-800/8 blur-[80px]" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: "linear-gradient(rgba(147,51,234,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(147,51,234,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className={`relative z-10 w-full max-w-md transition-all duration-500 ${animating ? "scale-95 opacity-0" : "scale-100 opacity-100"}`}>

        {/* Logo + Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <img
                src="/logo.svg"
                alt="HangmanPro"
                className="w-20 h-20 rounded-2xl shadow-2xl"
                style={{ filter: "drop-shadow(0 0 24px rgba(147,51,234,0.7))" }}
              />
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-400 opacity-20 blur-md -z-10" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-foreground tracking-tight">
            Hangman<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Pro</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">Word guessing game — who will top the leaderboard?</p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-6 border border-white/10 shadow-2xl">

          {/* Tabs */}
          <div className="flex rounded-xl bg-muted p-1 mb-6">
            {(["existing", "new"] as const).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(""); }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  tab === t
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "existing" ? "👤 Select Player" : "✨ New Player"}
              </button>
            ))}
          </div>

          {tab === "existing" ? (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground mb-3">Choose your profile to continue</p>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1 custom-scroll">
                {players.map(p => {
                  const winRate = p.totalGames > 0 ? Math.round(p.wins / p.totalGames * 100) : 0;
                  const isSelected = selectedId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelect(p.id)}
                      className={`w-full flex items-center gap-4 p-3.5 rounded-xl border transition-all text-left ${
                        isSelected
                          ? "border-primary bg-primary/10 shadow-[0_0_16px_rgba(147,51,234,0.2)]"
                          : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className="text-3xl">{p.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-foreground">{p.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {p.wins}W · {p.losses}L · {winRate}% win rate
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {p.currentStreak > 0 && (
                          <span className="text-xs text-orange-400 font-semibold">🔥 {p.currentStreak}</span>
                        )}
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
                        }`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
              <button
                onClick={handleExistingLogin}
                disabled={!selectedId}
                className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-base hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                Continue as {players.find(p => p.id === selectedId)?.name ?? "…"} →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">Create your new player profile</p>
              <div>
                <label className="block text-sm text-muted-foreground mb-1.5">Your Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => { setNewName(e.target.value); setError(""); }}
                  onKeyDown={e => e.key === "Enter" && handleNewLogin()}
                  placeholder="Enter your name..."
                  maxLength={20}
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
              </div>

              {/* Avatar preview */}
              {newName.trim().length >= 1 && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <span className="text-3xl">🎮</span>
                  <div>
                    <div className="font-semibold text-foreground">{newName}</div>
                    <div className="text-xs text-muted-foreground">New player · 0 games played</div>
                  </div>
                </div>
              )}

              <button
                onClick={handleNewLogin}
                disabled={!newName.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-base hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                Start Playing →
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          CodeAlpha Python Internship — Task 1 · HangmanPro
        </p>
      </div>
    </div>
  );
}
