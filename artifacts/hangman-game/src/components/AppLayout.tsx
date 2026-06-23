import { ReactNode, useState } from "react";
import { useLocation } from "wouter";
import { useGame } from "@/context/GameContext";

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

const navItems: NavItem[] = [
  { label: "Dashboard",    path: "/",             icon: "📊" },
  { label: "Play Game",   path: "/play",          icon: "🎮" },
  { label: "Players",     path: "/players",       icon: "👥" },
  { label: "Achievements",path: "/achievements",  icon: "🏅" },
  { label: "Python Code", path: "/python",        icon: "🐍" },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [location, navigate] = useLocation();
  const { currentPlayer, players, setCurrentPlayer } = useGame();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPlayerPicker, setShowPlayerPicker] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`flex flex-col transition-all duration-300 ease-in-out border-r border-sidebar-border bg-sidebar ${
          sidebarOpen ? "w-64" : "w-16"
        }`}
        style={{ minHeight: "100vh" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
          <img
            src="/logo.svg"
            alt="HangmanPro Logo"
            className="w-9 h-9 rounded-xl shadow-lg flex-shrink-0"
            style={{ filter: "drop-shadow(0 0 8px rgba(147,51,234,0.5))" }}
          />
          {sidebarOpen && (
            <div className="overflow-hidden">
              <div className="font-bold text-sidebar-foreground text-base leading-tight">HangmanPro</div>
              <div className="text-xs text-muted-foreground">Word Game</div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto text-muted-foreground hover:text-sidebar-foreground transition-colors flex-shrink-0"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`sidebar-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                location === item.path ? "active text-primary" : "text-sidebar-foreground"
              }`}
            >
              <span className="text-xl flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Current Player */}
        {sidebarOpen && currentPlayer && (
          <div className="p-3 border-t border-sidebar-border">
            <div className="text-xs text-muted-foreground mb-2 px-1">Active Player</div>
            <button
              onClick={() => setShowPlayerPicker(!showPlayerPicker)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg glass-card hover:bg-sidebar-accent transition-all"
            >
              <span className="text-2xl">{currentPlayer.avatar}</span>
              <div className="flex-1 text-left overflow-hidden">
                <div className="text-sm font-semibold text-sidebar-foreground truncate">{currentPlayer.name}</div>
                <div className="text-xs text-muted-foreground">{currentPlayer.wins}W / {currentPlayer.losses}L</div>
              </div>
              <span className="text-muted-foreground text-xs">▼</span>
            </button>
            {showPlayerPicker && (
              <div className="mt-2 space-y-1">
                {players.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setCurrentPlayer(p); setShowPlayerPicker(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                      p.id === currentPlayer.id ? "bg-primary/20 text-primary" : "hover:bg-sidebar-accent text-sidebar-foreground"
                    }`}
                  >
                    <span>{p.avatar}</span>
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {!sidebarOpen && currentPlayer && (
          <div className="p-3 border-t border-sidebar-border flex justify-center">
            <span className="text-2xl">{currentPlayer.avatar}</span>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
