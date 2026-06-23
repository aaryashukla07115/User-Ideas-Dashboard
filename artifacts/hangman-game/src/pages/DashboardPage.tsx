import { useLocation } from "wouter";
import { useGame } from "@/context/GameContext";

const PHASE_INFO = [
  { key: "Easy",   label: "Simple",  icon: "🟢", color: "text-green-400",  bg: "bg-green-500/15 border-green-500/30"  },
  { key: "Medium", label: "Medium",  icon: "🟡", color: "text-yellow-400", bg: "bg-yellow-500/15 border-yellow-500/30" },
  { key: "Hard",   label: "Hard",    icon: "🔴", color: "text-red-400",    bg: "bg-red-500/15 border-red-500/30"       },
  { key: "Timed",  label: "Timed",   icon: "⏱️", color: "text-cyan-400",   bg: "bg-cyan-500/15 border-cyan-500/30"     },
];

export function DashboardPage() {
  const [, navigate] = useLocation();
  const { players, gameHistory, currentPlayer, getTotalStats } = useGame();
  const stats = getTotalStats();

  const topPlayers = [...players].sort((a, b) => b.wins - a.wins).slice(0, 5);
  const recentGames = gameHistory.slice(0, 6);
  const winRate = currentPlayer && currentPlayer.totalGames > 0
    ? Math.round(currentPlayer.wins / currentPlayer.totalGames * 100) : 0;

  const savedLevel = parseInt(localStorage.getItem(`campaign_level_${currentPlayer?.id}`) ?? "1");
  const campaignLevel = isNaN(savedLevel) ? 1 : Math.min(savedLevel, 40);
  const campaignPhaseIdx = Math.min(Math.floor((campaignLevel - 1) / 10), 3);
  const campaignPhase = PHASE_INFO[campaignPhaseIdx];
  const gameInPhase = ((campaignLevel - 1) % 10) + 1;
  const campaignPct = Math.round(((campaignLevel - 1) / 40) * 100);

  const categoryCount: Record<string, number> = {};
  gameHistory.forEach(g => { categoryCount[g.category] = (categoryCount[g.category] || 0) + 1; });
  const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      {/* ── Hero welcome ── */}
      <div className="relative rounded-2xl overflow-hidden border border-primary/20 bg-gradient-to-br from-purple-600/15 via-card to-cyan-500/10 p-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{currentPlayer?.avatar ?? "🎮"}</span>
            <div>
              <h1 className="text-2xl font-black text-foreground">
                Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">{currentPlayer?.name ?? "Player"}</span>!
              </h1>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="text-sm text-muted-foreground">
                  🏆 <span className="text-primary font-bold">{currentPlayer?.wins ?? 0}</span> wins
                </span>
                <span className="text-muted-foreground/40">·</span>
                <span className="text-sm text-muted-foreground">
                  🔥 <span className="text-orange-400 font-bold">{currentPlayer?.currentStreak ?? 0}</span> streak
                </span>
                <span className="text-muted-foreground/40">·</span>
                <span className="text-sm text-muted-foreground">
                  🎯 <span className="text-green-400 font-bold">{winRate}%</span> win rate
                </span>
              </div>
            </div>
          </div>
          <button onClick={() => navigate("/play")}
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-base shadow-lg hover:shadow-[0_0_24px_rgba(147,51,234,0.5)] hover:scale-105 transition-all flex items-center gap-2">
            🎮 Play Now
          </button>
        </div>

        {/* Campaign progress */}
        <div className={`mt-5 rounded-xl border p-4 ${campaignPhase.bg}`}>
          <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{campaignPhase.icon}</span>
              <div>
                <span className={`text-sm font-bold ${campaignPhase.color}`}>{campaignPhase.label} Phase</span>
                <span className="text-xs text-muted-foreground ml-2">· Game {gameInPhase}/10</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Campaign Progress</span>
              <span className={`text-sm font-black ${campaignPhase.color}`}>
                Level {campaignLevel}<span className="text-muted-foreground font-normal">/40</span>
              </span>
            </div>
          </div>
          <div className="flex gap-1 mb-2">
            {PHASE_INFO.map((ph, i) => {
              const phStart = i * 10 + 1;
              const phEnd = (i + 1) * 10;
              const done = campaignLevel > phEnd;
              const active = campaignLevel >= phStart && campaignLevel <= phEnd;
              const pct = done ? 100 : active ? ((campaignLevel - phStart) / 10) * 100 : 0;
              return (
                <div key={ph.key} className="flex-1 space-y-0.5">
                  <div className="text-[9px] text-muted-foreground text-center font-medium">{ph.label}</div>
                  <div className="w-full h-2 bg-muted/50 rounded-full overflow-hidden">
                    <div className={`h-2 rounded-full transition-all duration-500 ${
                      done ? "bg-green-500" : active ? "bg-gradient-to-r from-purple-500 to-cyan-400" : "bg-muted"
                    }`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between items-center">
            <div className="flex gap-1.5 flex-wrap">
              {PHASE_INFO.map((ph, i) => {
                const done = campaignLevel > (i + 1) * 10;
                const active = campaignLevel >= i * 10 + 1 && campaignLevel <= (i + 1) * 10;
                return (
                  <span key={ph.key} className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                    done ? "bg-green-500/15 border-green-500/30 text-green-400" :
                    active ? `${ph.bg} ${ph.color}` :
                    "bg-muted/20 border-border text-muted-foreground/40"
                  }`}>
                    {done ? "✅" : active ? ph.icon : "🔒"} {ph.label}
                  </span>
                );
              })}
            </div>
            <span className="text-xs text-muted-foreground">{campaignPct}% complete</span>
          </div>
        </div>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🎯" label="Total Games"  value={stats.totalGames.toString()}    sub="all time"            color="purple" />
        <StatCard icon="🏆" label="Total Wins"   value={stats.totalWins.toString()}     sub={`${stats.winRate}% win rate`} color="cyan" />
        <StatCard icon="🔥" label="Best Streak"  value={(currentPlayer?.bestStreak ?? 0).toString()} sub="consecutive wins" color="orange" />
        <StatCard icon="🎖️" label="Avg Mistakes" value={stats.avgWrong.toString()}      sub="per game"            color="red" />
      </div>

      {/* ── Middle row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Leaderboard */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            🏅 Leaderboard
            <span className="text-xs text-muted-foreground font-normal ml-auto">{players.length} player{players.length !== 1 ? "s" : ""}</span>
          </h2>
          {players.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">🎮</div>
              <p className="text-sm">Play some games to appear on the leaderboard!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {topPlayers.map((p, i) => {
                const wr = p.totalGames > 0 ? Math.round(p.wins / p.totalGames * 100) : 0;
                const isMe = p.id === currentPlayer?.id;
                return (
                  <div key={p.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    isMe ? "border-primary/40 bg-primary/5" : "border-card-border bg-card hover:border-white/15"
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-base flex-shrink-0 ${
                      i === 0 ? "bg-yellow-500/20 text-yellow-400" : i === 1 ? "bg-gray-400/20 text-gray-400" : i === 2 ? "bg-amber-700/20 text-amber-600" : "bg-muted text-muted-foreground text-sm"
                    }`}>
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </div>
                    <span className="text-2xl flex-shrink-0">{p.avatar}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground flex items-center gap-2">
                        {p.name} {isMe && <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">You</span>}
                      </div>
                      <div className="text-xs text-muted-foreground">{p.totalGames} games · {wr}% win rate</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-bold text-primary">{p.wins}W</div>
                      {p.currentStreak > 0 && <div className="text-xs text-orange-400">🔥 {p.currentStreak}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Your stats */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">📈 Your Stats</h2>
          {currentPlayer && currentPlayer.totalGames > 0 ? (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Win Rate</span>
                  <span className="font-bold text-green-400">{winRate}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                  <div className="bg-gradient-to-r from-green-500 to-cyan-400 h-2.5 rounded-full transition-all"
                    style={{ width: `${winRate}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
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
                <div className="text-xs text-muted-foreground">Current Streak</div>
                <div className="text-xs text-muted-foreground">(Best: {currentPlayer.bestStreak})</div>
              </div>
              {topCategory !== "—" && (
                <div className="text-center text-sm text-muted-foreground">
                  Favourite: <span className="text-accent font-semibold">{topCategory}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <div className="text-3xl mb-2">📊</div>
              <p className="text-sm">Play your first game to see stats!</p>
              <button onClick={() => navigate("/play")}
                className="mt-3 px-4 py-2 rounded-xl bg-primary/20 text-primary text-sm font-semibold hover:bg-primary/30 transition-all">
                Play Now →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Games ── */}
      {recentGames.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-lg font-bold text-foreground mb-4">🕒 Recent Games</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground border-b border-border text-xs">
                  <th className="text-left pb-3 font-medium">Player</th>
                  <th className="text-left pb-3 font-medium">Word</th>
                  <th className="text-left pb-3 font-medium">Category</th>
                  <th className="text-left pb-3 font-medium">Result</th>
                  <th className="text-left pb-3 font-medium">Mistakes</th>
                  <th className="text-left pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {recentGames.map(game => {
                  const player = players.find(p => p.id === game.playerId);
                  return (
                    <tr key={game.id} className="hover:bg-card/60 transition-colors">
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{player?.avatar ?? "👤"}</span>
                          <span className="text-foreground text-xs">{player?.name ?? "?"}</span>
                        </div>
                      </td>
                      <td className="py-2.5 font-mono font-bold text-primary text-xs">{game.word}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs">{game.category}</span>
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          game.result === "win" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                        }`}>
                          {game.result === "win" ? "✅ Win" : "❌ Loss"}
                        </span>
                      </td>
                      <td className="py-2.5 text-muted-foreground text-xs">{game.wrongGuesses}</td>
                      <td className="py-2.5 text-muted-foreground text-xs">{game.date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <div className="text-center text-xs text-muted-foreground pb-2">
        <span className="opacity-60">CodeAlpha Python Internship · Task 1 — HangmanPro · Built with React + TypeScript + Tailwind</span>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }: { icon: string; label: string; value: string; sub: string; color: string }) {
  const colors: Record<string, string> = {
    purple: "from-purple-600/20 to-purple-500/5 border-purple-500/30 text-purple-400",
    cyan:   "from-cyan-500/20 to-cyan-400/5 border-cyan-400/30 text-cyan-400",
    orange: "from-orange-500/20 to-orange-400/5 border-orange-400/30 text-orange-400",
    red:    "from-red-500/20 to-red-400/5 border-red-400/30 text-red-400",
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
