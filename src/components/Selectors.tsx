import { useState, useEffect } from "react";
import { getCalendar, getGames } from "@/lib/api";
import { Game, Week } from "@/types";

interface SelectorsProps {
  selectedYear?: number;
  setSelectedYear: (year: number | undefined) => void;
  selectedWeek?: number;
  setSelectedWeek: (week: number | undefined) => void;
  selectedGame?: Game;
  setSelectedGame: (game: Game | undefined) => void;
}

export default function Selectors({
  selectedYear,
  setSelectedYear,
  selectedWeek,
  setSelectedWeek,
  selectedGame,
  setSelectedGame,
}: SelectorsProps) {
  const [years, setYears] = useState<number[]>([]);
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - i);
    setYears(yearOptions);
    const storedApiKey = localStorage.getItem("cfb-api-key");
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
    // Restore persisted selections
    try {
      const persisted = JSON.parse(localStorage.getItem("cfb-selections") || "{}");
      if (persisted.year && yearOptions.includes(persisted.year)) {
        setSelectedYear(persisted.year);
      }
      if (persisted.week) {
        setSelectedWeek(persisted.week);
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  useEffect(() => {
    if (selectedYear && apiKey) {
      getCalendar(selectedYear, apiKey)
        .then((data) => {
            setWeeks(data);
            // Do not auto-select; let user choose
            setSelectedWeek(undefined);
            setSelectedGame(undefined);
            persistSelections(selectedYear, undefined, undefined);
        })
        .catch((err) => {
          console.error(err);
        });
    }
  }, [selectedYear, apiKey, setSelectedWeek, setSelectedGame]);

  useEffect(() => {
    if (selectedYear && selectedWeek && apiKey) {
      getGames(selectedYear, selectedWeek, apiKey).then((data) => {
        setGames(data);
        // Do not auto-select; preserve existing selection if still present
        if (selectedGame) {
          const stillExists = data.find(g => g.id === selectedGame.id);
          if (!stillExists) setSelectedGame(undefined);
        }
      });
    } else {
      setGames([]);
      setSelectedGame(undefined);
    }
    persistSelections(selectedYear, selectedWeek, selectedGame?.id);
  }, [selectedYear, selectedWeek, apiKey, selectedGame, setSelectedGame]);

  function persistSelections(year?: number, week?: number, gameId?: number) {
    try {
      localStorage.setItem(
        "cfb-selections",
        JSON.stringify({ year, week, gameId })
      );
    } catch {
      // ignore
    }
  }

  const sortedGames = [...games].sort((a, b) => {
    const aAway = a.away_team?.toLowerCase() || "";
    const bAway = b.away_team?.toLowerCase() || "";
    if (aAway < bAway) return -1;
    if (aAway > bAway) return 1;
    return 0;
  });

  return (
    <div>
      <div className="mb-4">
        <label
          htmlFor="year-selector"
          className="block text-sm font-medium text-gray-700"
        >
          Year
        </label>
        <select
          id="year-selector"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-black"
          value={selectedYear ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              setSelectedYear(undefined);
              setSelectedWeek(undefined);
              setSelectedGame(undefined);
            } else {
              setSelectedYear(parseInt(val));
            }
          }}
        >
          <option value="">Select year</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-4">
        <label
          htmlFor="week-selector"
          className="block text-sm font-medium text-gray-700"
        >
          Week
        </label>
        <select
          id="week-selector"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-black"
          value={selectedWeek ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              setSelectedWeek(undefined);
              setSelectedGame(undefined);
              return;
            }
            setSelectedWeek(parseInt(val));
          }}
        >
          <option value="">Select week</option>
          {weeks.map((week) => (
            <option key={`${week.seasonType}-${week.week}`} value={week.week}>
              {`Week ${week.week}`}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor="game-selector"
          className="block text-sm font-medium text-gray-700"
        >
          Game
        </label>
        <select
          id="game-selector"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-black"
          value={selectedGame?.id ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              setSelectedGame(undefined);
              return;
            }
            const gameId = parseInt(val);
            const game = games.find((g) => g.id === gameId);
            if (game) setSelectedGame(game);
          }}
          disabled={!selectedWeek}
        >
          <option value="">{selectedWeek ? "Select game" : "Select week first"}</option>
          {sortedGames.map((game) => (
            <option key={game.id} value={String(game.id)}>
              {`${game.away_team} at ${game.home_team}`}
            </option>
          ))}
        </select>
      </div>
      {selectedYear && selectedWeek && selectedGame && (
        <div className="mt-6 p-3 bg-white rounded border border-gray-300 text-sm text-gray-800 space-y-1">
          <div><span className="font-semibold">Year:</span> {selectedYear ?? '--'}</div>
          <div><span className="font-semibold">Week:</span> {selectedWeek ?? '--'}</div>
          <div>
            <span className="font-semibold">Game:</span>{" "}
            {selectedGame ? `${selectedGame.away_team} at ${selectedGame.home_team}` : '--'}
          </div>
        </div>
      )}
    </div>
  );
}
