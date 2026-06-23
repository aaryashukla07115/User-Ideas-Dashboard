import { useLocation } from "wouter";
import { useGame } from "@/context/GameContext";

export function DashboardPage() {
  const [, navigate] = useLocation();
  const { players, gameHistory, currentPlayer, getTotalStats } = useGame();
  const stats = getTotalStats();

  const topPlayers = [...players].sort((a, b) => b.wins - a.wins).slice(0, 3);
  const recentGames = gameHistory.slice(0, 5);

  const categoryCount: Record<string, number> = {};
  gameHistory.forEach(g => {
    categoryCount[g.category] = (categoryCount[g.category] || 0) + 1;
  });
  const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, <span className="text-primary">{currentPlayer?.name ?? "Player"}</span>! {currentPlayer?.avatar}
          </h1>
          <p className="text-muted-foreground mt-1">Ready to stretch your vocabulary today?</p>
        </div>
        <button
          onClick={() => navigate("/play")}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-base shadow-lg hover:shadow-xl hover:scale-105 transition-all"
        >
          🎮 Play Now
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🎯" label="Total Games" value={stats.totalGames.toString()} sub="all time" color="purple" />
        <StatCard icon="🏆" label="Total Wins" value={stats.totalWins.toString()} sub={`${stats.winRate}% win rate`} color="cyan" />
        <StatCard icon="🔥" label="Best Streak" value={(currentPlayer?.bestStreak ?? 0).toString()} sub="consecutive wins" color="orange" />
        <StatCard icon="❌" label="Avg Wrong" value={stats.avgWrong.toString()} sub="guesses per game" color="red" />
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            🏅 Leaderboard
          </h2>
          <div className="space-y-3">
            {topPlayers.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl bg-card border border-card-border hover:border-primary/30 transition-all">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                  i === 1 ? "bg-gray-400/20 text-gray-400" :
                  "bg-amber-700/20 text-amber-600"
                }`}>
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}
                </div>
                <span className="text-2xl">{p.avatar}</span>
                <div className="flex-1">
                  <div className="font-semibold text-foreground">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.totalGames} games played</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary">{p.wins} wins</div>
                  <div className="text-xs text-muted-foreground">
                    {p.totalGames > 0 ? Math.round(p.wins / p.totalGames * 100) : 0}% win rate
                  </div>
                </div>
                <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                  🔥 {p.currentStreak}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats Panel */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            📈 Your Stats
          </h2>
          {currentPlayer && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">Win Rate</span>
                <span className="font-bold text-green-400">
                  {currentPlayer.totalGames > 0
                    ? Math.round(currentPlayer.wins / currentPlayer.totalGames * 100)
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-cyan-400 h-2 rounded-full transition-all"
                  style={{ width: `${currentPlayer.totalGames > 0 ? Math.round(currentPlayer.wins / currentPlayer.totalGames * 100) : 0}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-green-400">{currentPlayer.wins}</div>
                  <div className="text-xs text-muted-foreground">Wins</div>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-red-400">{currentPlayer.losses}</div>
                  <div className="text-xs text-muted-foreground">Losses</div>
                </div>
              </div>
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-primary">🔥 {currentPlayer.currentStreak}</div>
                <div className="text-xs text-muted-foreground">Current Streak (Best: {currentPlayer.bestStreak})</div>
              </div>
              <div className="text-center text-sm text-muted-foreground pt-1">
                Top Category: <span className="text-accent font-semibold">{topCategory}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Games */}
      <div className="glass-card rounded-2xl p-5">
        <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          🕒 Recent Games
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border">
                <th className="text-left pb-3 font-medium">Player</th>
                <th className="text-left pb-3 font-medium">Word</th>
                <th className="text-left pb-3 font-medium">Category</th>
                <th className="text-left pb-3 font-medium">Result</th>
                <th className="text-left pb-3 font-medium">Wrong</th>
                <th className="text-left pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentGames.map(game => {
                const player = players.find(p => p.id === game.playerId);
                return (
                  <tr key={game.id} className="hover:bg-card/50 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <span>{player?.avatar ?? "👤"}</span>
                        <span className="text-foreground">{player?.name ?? "Unknown"}</span>
                      </div>
                    </td>
                    <td className="py-3 font-mono font-bold text-primary">{game.word}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs">{game.category}</span>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        game.result === "win"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}>
                        {game.result === "win" ? "✅ Win" : "❌ Loss"}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">{game.wrongGuesses}/6</td>
                    <td className="py-3 text-muted-foreground">{game.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon, label, value, sub, color
}: { icon: string; label: string; value: string; sub: string; color: string }) {
  const colors: Record<string, string> = {
    purple: "from-purple-600/20 to-purple-500/5 border-purple-500/30 text-purple-400",
    cyan: "from-cyan-500/20 to-cyan-400/5 border-cyan-400/30 text-cyan-400",
    orange: "from-orange-500/20 to-orange-400/5 border-orange-400/30 text-orange-400",
    red: "from-red-500/20 to-red-400/5 border-red-400/30 text-red-400",
  };
  return (
    <div className={`rounded-2xl p-5 bg-gradient-to-br border ${colors[color] ?? colors.purple}`}>
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-sm font-medium text-foreground/80">{label}</div>
      <div className="text-xs text-muted-foreground mt-1">{sub}</div>
    </div>
  );
}
