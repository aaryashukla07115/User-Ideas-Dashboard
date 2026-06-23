import { useGame } from "@/context/GameContext";

interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  check: (stats: AchievStats) => boolean;
  rarity: "common" | "rare" | "epic" | "legendary";
}

interface AchievStats {
  totalGames: number;
  totalWins: number;
  perfectWins: number;
  currentStreak: number;
  bestStreak: number;
  losses: number;
  categories: Set<string>;
}

const ACHIEVEMENTS: Achievement[] = [
  { id: "first_win",    icon: "🏆", title: "First Blood",       desc: "Win your first game",                    rarity: "common",    check: s => s.totalWins >= 1 },
  { id: "five_wins",   icon: "⭐", title: "Getting Warmed Up", desc: "Win 5 games",                            rarity: "common",    check: s => s.totalWins >= 5 },
  { id: "ten_wins",    icon: "🌟", title: "Word Warrior",      desc: "Win 10 games",                           rarity: "rare",      check: s => s.totalWins >= 10 },
  { id: "25_wins",     icon: "💫", title: "Vocabulary Ninja",  desc: "Win 25 games",                           rarity: "epic",      check: s => s.totalWins >= 25 },
  { id: "perfect",     icon: "✨", title: "Flawless",          desc: "Win a game with zero wrong guesses",     rarity: "rare",      check: s => s.perfectWins >= 1 },
  { id: "3_perfect",   icon: "💎", title: "Diamond Mind",      desc: "Win 3 games with zero wrong guesses",    rarity: "epic",      check: s => s.perfectWins >= 3 },
  { id: "streak3",     icon: "🔥", title: "On Fire",           desc: "Win 3 games in a row",                   rarity: "common",    check: s => s.bestStreak >= 3 },
  { id: "streak5",     icon: "🌋", title: "Unstoppable",       desc: "Win 5 games in a row",                   rarity: "rare",      check: s => s.bestStreak >= 5 },
  { id: "streak10",    icon: "⚡", title: "Legend",            desc: "Win 10 games in a row",                  rarity: "legendary", check: s => s.bestStreak >= 10 },
  { id: "10_games",    icon: "🎮", title: "Regular Player",    desc: "Play 10 games",                          rarity: "common",    check: s => s.totalGames >= 10 },
  { id: "50_games",    icon: "🕹️", title: "Dedicated",         desc: "Play 50 games",                          rarity: "rare",      check: s => s.totalGames >= 50 },
  { id: "all_cats",    icon: "🌈", title: "Explorer",          desc: "Play in all 5 categories",               rarity: "epic",      check: s => s.categories.size >= 5 },
  { id: "comeback",    icon: "🦅", title: "Comeback King",     desc: "Win after 3 consecutive losses",         rarity: "rare",      check: s => s.totalWins >= 1 && s.losses >= 3 },
  { id: "century",     icon: "👑", title: "Century Club",      desc: "Win 100 games",                          rarity: "legendary", check: s => s.totalWins >= 100 },
  { id: "veteran",     icon: "🎖️", title: "Veteran",           desc: "Play 100 total games",                   rarity: "legendary", check: s => s.totalGames >= 100 },
];

const RARITY_STYLE: Record<string, string> = {
  common:    "border-slate-500/30 bg-slate-500/5",
  rare:      "border-blue-500/40 bg-blue-500/8",
  epic:      "border-purple-500/40 bg-purple-500/10",
  legendary: "border-yellow-400/50 bg-yellow-400/8",
};
const RARITY_BADGE: Record<string, string> = {
  common:    "bg-slate-500/20 text-slate-400",
  rare:      "bg-blue-500/20 text-blue-400",
  epic:      "bg-purple-500/20 text-purple-400",
  legendary: "bg-yellow-400/20 text-yellow-400",
};

export function AchievementsPage() {
  const { currentPlayer, gameHistory } = useGame();

  const myHistory = gameHistory.filter(g => g.playerId === currentPlayer?.id);
  const stats: AchievStats = {
    totalGames: currentPlayer?.totalGames ?? 0,
    totalWins: currentPlayer?.wins ?? 0,
    perfectWins: myHistory.filter(g => g.result === "win" && g.wrongGuesses === 0).length,
    currentStreak: currentPlayer?.currentStreak ?? 0,
    bestStreak: currentPlayer?.bestStreak ?? 0,
    losses: currentPlayer?.losses ?? 0,
    categories: new Set(myHistory.map(g => g.category)),
  };

  const unlocked = ACHIEVEMENTS.filter(a => a.check(stats));
  const locked   = ACHIEVEMENTS.filter(a => !a.check(stats));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">🏅 Achievements</h1>
          <p className="text-muted-foreground mt-1">
            {currentPlayer?.avatar} {currentPlayer?.name} — {unlocked.length}/{ACHIEVEMENTS.length} unlocked
          </p>
        </div>
        <div className="glass-card rounded-2xl px-5 py-3 border border-card-border text-center">
          <div className="text-2xl font-bold text-primary">{unlocked.length}</div>
          <div className="text-xs text-muted-foreground">of {ACHIEVEMENTS.length}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Overall Progress</span>
          <span className="text-primary font-semibold">{Math.round(unlocked.length / ACHIEVEMENTS.length * 100)}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
          <div
            className="h-2.5 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-700"
            style={{ width: `${Math.round(unlocked.length / ACHIEVEMENTS.length * 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-3 text-xs">
          {(["common","rare","epic","legendary"] as const).map(r => {
            const total = ACHIEVEMENTS.filter(a => a.rarity === r).length;
            const got   = unlocked.filter(a => a.rarity === r).length;
            return (
              <div key={r} className={`px-2 py-1 rounded-lg ${RARITY_BADGE[r]}`}>
                {got}/{total} {r.charAt(0).toUpperCase() + r.slice(1)}
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlocked */}
      {unlocked.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span> Unlocked ({unlocked.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {unlocked.map(a => (
              <AchievCard key={a.id} a={a} unlocked />
            ))}
          </div>
        </div>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-muted-foreground/40 inline-block"></span> Locked ({locked.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {locked.map(a => (
              <AchievCard key={a.id} a={a} unlocked={false} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AchievCard({ a, unlocked }: { a: Achievement; unlocked: boolean }) {
  return (
    <div className={`rounded-2xl p-4 border transition-all ${
      unlocked
        ? `${RARITY_STYLE[a.rarity]} hover:scale-[1.02]`
        : "border-white/5 bg-white/[0.02] opacity-50"
    }`}>
      <div className="flex items-center gap-3">
        <div className={`text-3xl w-12 h-12 flex items-center justify-center rounded-xl ${
          unlocked ? "bg-white/10" : "bg-white/5 grayscale"
        }`}>
          {unlocked ? a.icon : "🔒"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-bold text-sm ${unlocked ? "text-foreground" : "text-muted-foreground"}`}>{a.title}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${RARITY_BADGE[a.rarity]}`}>
              {a.rarity}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{a.desc}</p>
        </div>
      </div>
    </div>
  );
}
