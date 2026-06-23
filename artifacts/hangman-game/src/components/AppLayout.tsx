import { ReactNode, useState } from "react";
import { useLocation } from "wouter";
import { useGame } from "@/context/GameContext";

interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: string;
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [location, navigate] = useLocation();
  const { currentPlayer, players, setCurrentPlayer } = useGame();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPlayerPicker, setShowPlayerPicker] = useState(false);

  const savedLevel = parseInt(localStorage.getItem(`campaign_level_${currentPlayer?.id}`) ?? "1");
  const campaignLevel = isNaN(savedLevel) ? 1 : Math.min(savedLevel, 40);
  const phaseLabels = ["Simple","Medium","Hard","Timed"];
  const phaseIdx = Math.min(Math.floor((campaignLevel - 1) / 10), 3);
  const phaseColors = ["text-green-400","text-yellow-400","text-red-400","text-cyan-400"];
  const phaseIcons = ["🟢","🟡","🔴","⏱️"];

  const navItems: NavItem[] = [
    { label: "Dashboard",     path: "/",            icon: "📊" },
    { label: "Play Game",     path: "/play",         icon: "🎮", badge: `Lv.${campaignLevel}` },
    { label: "Players",       path: "/players",      icon: "👥" },
    { label: "Achievements",  path: "/achievements", icon: "🏅" },
    { label: "Python Code",   path: "/python",       icon: "🐍" },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className={`flex flex-col transition-all duration-300 ease-in-out border-r border-sidebar-border bg-sidebar ${sidebarOpen ? "w-60" : "w-14"}`}
        style={{ minHeight: "100vh" }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-3 py-4 border-b border-sidebar-border">
          <div className="relative flex-shrink-0">
            <img src="/logo.svg" alt="HangmanPro" className="w-8 h-8 rounded-lg shadow-lg"
              style={{ filter: "drop-shadow(0 0 8px rgba(147,51,234,0.5))" }} />
          </div>
          {sidebarOpen && (
            <div className="flex-1 overflow-hidden">
              <div className="font-black text-sidebar-foreground text-sm leading-tight">HangmanPro</div>
              <div className="text-[10px] text-muted-foreground">CodeAlpha · Task 1</div>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-sidebar-foreground transition-colors rounded text-xs">
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Campaign mini-badge */}
        {sidebarOpen && campaignLevel > 1 && (
          <div className="mx-3 mt-3 px-3 py-2 rounded-xl bg-primary/5 border border-primary/15">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">{phaseIcons[phaseIdx]}</span>
                <div>
                  <div className={`text-[10px] font-bold ${phaseColors[phaseIdx]}`}>{phaseLabels[phaseIdx]} Phase</div>
                  <div className="text-[9px] text-muted-foreground">Level {campaignLevel}/40</div>
                </div>
              </div>
              <div className="text-[10px] text-muted-foreground">{Math.round(((campaignLevel-1)/40)*100)}%</div>
            </div>
            <div className="w-full bg-muted rounded-full h-1 mt-1.5 overflow-hidden">
              <div className="h-1 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all"
                style={{ width: `${((campaignLevel-1)/40)*100}%` }} />
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 py-3 space-y-0.5 px-2 mt-1">
          {navItems.map(item => {
            const isActive = location === item.path;
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                className={`sidebar-item w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? "active text-primary bg-primary/10" : "text-sidebar-foreground hover:text-primary hover:bg-primary/5"
                }`}>
                <span className="text-xl flex-shrink-0">{item.icon}</span>
                {sidebarOpen && (
                  <>
                    <span className="flex-1 truncate text-left">{item.label}</span>
                    {item.badge && item.path === "/play" && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                      }`}>{item.badge}</span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Player card */}
        {currentPlayer && (
          <div className="p-2 border-t border-sidebar-border">
            {sidebarOpen && <div className="text-[10px] text-muted-foreground px-1 mb-1.5 font-medium uppercase tracking-wider">Active Player</div>}
            <button onClick={() => setShowPlayerPicker(!showPlayerPicker)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sidebar-accent transition-all">
              <span className="text-2xl flex-shrink-0">{currentPlayer.avatar}</span>
              {sidebarOpen && (
                <>
                  <div className="flex-1 text-left overflow-hidden">
                    <div className="text-xs font-bold text-sidebar-foreground truncate">{currentPlayer.name}</div>
                    <div className="text-[10px] text-muted-foreground">{currentPlayer.wins}W · {currentPlayer.losses}L · 🔥{currentPlayer.currentStreak}</div>
                  </div>
                  <span className="text-muted-foreground text-xs flex-shrink-0">▼</span>
                </>
              )}
            </button>
            {showPlayerPicker && sidebarOpen && players.length > 1 && (
              <div className="mt-1 space-y-0.5 max-h-36 overflow-y-auto">
                {players.filter(p => p.id !== currentPlayer.id).map(p => (
                  <button key={p.id}
                    onClick={() => { setCurrentPlayer(p); setShowPlayerPicker(false); }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-sidebar-foreground hover:bg-sidebar-accent transition-all">
                    <span>{p.avatar}</span>
                    <span className="truncate">{p.name}</span>
                    <span className="ml-auto text-muted-foreground">{p.wins}W</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
