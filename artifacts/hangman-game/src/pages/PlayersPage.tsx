import { useState } from "react";
import { useGame, Player } from "@/context/GameContext";

const AVATARS = ["🦁","🐯","🦊","🐺","🦝","🐸","🦄","🐉","🦋","🐙","🦖","🤖","🧙","🥷","👾","🦸","🐼","🦩","🐬","🦅","🌟","⚡","🎭","🎯"];

export function PlayersPage() {
  const { players, currentPlayer, setCurrentPlayer, addPlayer, gameHistory } = useGame();
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState(AVATARS[0]);
  const [showForm, setShowForm] = useState(false);
  const [sortBy, setSortBy] = useState<"wins" | "winRate" | "streak">("wins");

  const handleAdd = () => {
    if (!newName.trim()) return;
    const p = addPlayer(newName.trim(), newAvatar);
    setCurrentPlayer(p);
    setNewName("");
    setNewAvatar(AVATARS[0]);
    setShowForm(false);
  };

  const sorted = [...players].sort((a, b) => {
    if (sortBy === "wins") return b.wins - a.wins;
    if (sortBy === "streak") return b.bestStreak - a.bestStreak;
    const rateA = a.totalGames > 0 ? a.wins / a.totalGames : 0;
    const rateB = b.totalGames > 0 ? b.wins / b.totalGames : 0;
    return rateB - rateA;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">👥 Players</h1>
          <p className="text-muted-foreground mt-1">Manage and compete with players</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-lg"
        >
          + Add Player
        </button>
      </div>

      {showForm && (
        <div className="glass-card rounded-2xl p-5 border border-primary/30">
          <h3 className="text-lg font-bold text-foreground mb-4">New Player</h3>
          <div className="mb-3">
            <label className="text-xs text-muted-foreground mb-2 block">Choose Avatar</label>
            <div className="grid grid-cols-12 gap-1">
              {AVATARS.map(av => (
                <button key={av} onClick={() => setNewAvatar(av)}
                  className={`aspect-square rounded-lg text-base flex items-center justify-center border transition-all ${newAvatar === av ? "bg-primary/20 border-primary scale-110" : "bg-card border-input hover:bg-primary/10"}`}>
                  {av}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAdd()}
              placeholder="Enter player name..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-card border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <button
              onClick={handleAdd}
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all"
            >
              Add
            </button>
            <button
              onClick={() => { setShowForm(false); setNewName(""); }}
              className="px-4 py-2.5 rounded-xl bg-secondary text-secondary-foreground hover:opacity-80 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Sort */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Sort by:</span>
        {(["wins", "winRate", "streak"] as const).map(s => (
          <button
            key={s}
            onClick={() => setSortBy(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              sortBy === s ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-primary/20"
            }`}
          >
            {s === "wins" ? "🏆 Wins" : s === "winRate" ? "📊 Win Rate" : "🔥 Streak"}
          </button>
        ))}
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {sorted.map((p, i) => {
          const winRate = p.totalGames > 0 ? Math.round(p.wins / p.totalGames * 100) : 0;
          const isActive = currentPlayer?.id === p.id;
          const playerGames = gameHistory.filter(g => g.playerId === p.id);

          return (
            <PlayerCard
              key={p.id}
              player={p}
              rank={i + 1}
              winRate={winRate}
              isActive={isActive}
              recentGames={playerGames.slice(0, 5)}
              onSelect={() => setCurrentPlayer(p)}
            />
          );
        })}
      </div>
    </div>
  );
}

function PlayerCard({
  player, rank, winRate, isActive, recentGames, onSelect
}: {
  player: Player;
  rank: number;
  winRate: number;
  isActive: boolean;
  recentGames: Array<{ result: "win" | "loss" }>;
  onSelect: () => void;
}) {
  return (
    <div
      className={`glass-card rounded-2xl p-5 border transition-all cursor-pointer hover:scale-[1.02] ${
        isActive ? "border-primary shadow-[0_0_20px_rgba(147,51,234,0.3)]" : "border-card-border hover:border-primary/40"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="text-4xl">{player.avatar}</span>
            {isActive && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-background"></div>
            )}
          </div>
          <div>
            <div className="font-bold text-lg text-foreground">{player.name}</div>
            <div className="text-xs text-muted-foreground">Joined {player.joinedAt}</div>
          </div>
        </div>
        <div className={`text-sm font-bold px-2 py-1 rounded-lg ${
          rank === 1 ? "bg-yellow-500/20 text-yellow-400" :
          rank === 2 ? "bg-gray-400/20 text-gray-300" :
          rank === 3 ? "bg-amber-700/20 text-amber-500" :
          "bg-muted text-muted-foreground"
        }`}>
          #{rank}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 bg-green-500/10 rounded-xl">
          <div className="font-bold text-green-400 text-lg">{player.wins}</div>
          <div className="text-xs text-muted-foreground">Wins</div>
        </div>
        <div className="text-center p-2 bg-red-500/10 rounded-xl">
          <div className="font-bold text-red-400 text-lg">{player.losses}</div>
          <div className="text-xs text-muted-foreground">Losses</div>
        </div>
        <div className="text-center p-2 bg-primary/10 rounded-xl">
          <div className="font-bold text-primary text-lg">{player.totalGames}</div>
          <div className="text-xs text-muted-foreground">Games</div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Win Rate</span>
          <span className="text-green-400 font-semibold">{winRate}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-1.5">
          <div
            className="bg-gradient-to-r from-green-500 to-cyan-400 h-1.5 rounded-full transition-all"
            style={{ width: `${winRate}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-1 text-sm">
          <span>🔥</span>
          <span className="text-orange-400 font-bold">{player.currentStreak}</span>
          <span className="text-muted-foreground text-xs">/ best {player.bestStreak}</span>
        </div>
        <div className="flex gap-1">
          {recentGames.slice(0, 5).map((g, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${g.result === "win" ? "bg-green-400" : "bg-red-400"}`}
              title={g.result}
            />
          ))}
        </div>
      </div>

      {isActive && (
        <div className="mt-3 text-center text-xs text-primary font-semibold bg-primary/10 py-1 rounded-lg">
          ✓ Currently Playing
        </div>
      )}
    </div>
  );
}
