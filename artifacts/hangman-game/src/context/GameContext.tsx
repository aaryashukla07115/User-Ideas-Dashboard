import { createContext, useContext, useState, ReactNode } from "react";

export interface Player {
  id: string;
  name: string;
  avatar: string;
  wins: number;
  losses: number;
  totalGames: number;
  bestStreak: number;
  currentStreak: number;
  joinedAt: string;
}

export interface GameRecord {
  id: string;
  playerId: string;
  word: string;
  result: "win" | "loss";
  wrongGuesses: number;
  category: string;
  duration: number;
  date: string;
}

interface GameContextType {
  players: Player[];
  currentPlayer: Player | null;
  gameHistory: GameRecord[];
  setCurrentPlayer: (player: Player) => void;
  addPlayer: (name: string, avatar: string) => Player;
  recordGame: (record: Omit<GameRecord, "id" | "date">) => void;
  getTotalStats: () => { totalGames: number; totalWins: number; winRate: number; avgWrong: number };
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [gameHistory, setGameHistory] = useState<GameRecord[]>([]);

  const addPlayer = (name: string, avatar: string): Player => {
    const newPlayer: Player = {
      id: Date.now().toString(),
      name,
      avatar,
      wins: 0,
      losses: 0,
      totalGames: 0,
      bestStreak: 0,
      currentStreak: 0,
      joinedAt: new Date().toISOString().split("T")[0],
    };
    setPlayers(prev => [...prev, newPlayer]);
    return newPlayer;
  };

  const recordGame = (record: Omit<GameRecord, "id" | "date">) => {
    const newRecord: GameRecord = {
      ...record,
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
    };
    setGameHistory(prev => [newRecord, ...prev]);
    setPlayers(prev =>
      prev.map(p => {
        if (p.id !== record.playerId) return p;
        const isWin = record.result === "win";
        const newStreak = isWin ? p.currentStreak + 1 : 0;
        return {
          ...p,
          wins: isWin ? p.wins + 1 : p.wins,
          losses: isWin ? p.losses : p.losses + 1,
          totalGames: p.totalGames + 1,
          currentStreak: newStreak,
          bestStreak: Math.max(p.bestStreak, newStreak),
        };
      })
    );
    if (record.playerId === currentPlayer?.id) {
      setCurrentPlayer(prev => {
        if (!prev) return null;
        const isWin = record.result === "win";
        const newStreak = isWin ? prev.currentStreak + 1 : 0;
        return {
          ...prev,
          wins: isWin ? prev.wins + 1 : prev.wins,
          losses: isWin ? prev.losses : prev.losses + 1,
          totalGames: prev.totalGames + 1,
          currentStreak: newStreak,
          bestStreak: Math.max(prev.bestStreak, newStreak),
        };
      });
    }
  };

  const getTotalStats = () => {
    const totalGames = gameHistory.length;
    const totalWins = gameHistory.filter(g => g.result === "win").length;
    const winRate = totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0;
    const avgWrong = totalGames > 0
      ? Math.round(gameHistory.reduce((sum, g) => sum + g.wrongGuesses, 0) / totalGames * 10) / 10
      : 0;
    return { totalGames, totalWins, winRate, avgWrong };
  };

  return (
    <GameContext.Provider value={{ players, currentPlayer, gameHistory, setCurrentPlayer, addPlayer, recordGame, getTotalStats }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
