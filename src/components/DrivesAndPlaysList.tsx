import { useState, useEffect } from "react";
import { getDrives, getPlayStats } from "@/lib/api";
import { Drive, Game, Play } from "@/types";

interface DrivesAndPlaysListProps {
  selectedYear?: number;
  selectedWeek?: number;
  selectedGame: Game;
  setSelectedPlay: (play: Play) => void;
}

export default function DrivesAndPlaysList({
  selectedYear,
  selectedWeek,
  selectedGame,
  setSelectedPlay,
}: DrivesAndPlaysListProps) {
  const [drives, setDrives] = useState<Drive[]>([]);
  const [plays, setPlays] = useState<Play[]>([]);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [drivesLoading, setDrivesLoading] = useState(false);
  const [playsLoading, setPlaysLoading] = useState(false);
  const [drivesError, setDrivesError] = useState<string | null>(null);
  const [playsError, setPlaysError] = useState<string | null>(null);

  useEffect(() => {
    const storedApiKey = localStorage.getItem("cfb-api-key");
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
  }, []);

  useEffect(() => {
    if (selectedYear && selectedWeek && selectedGame && apiKey) {
      setDrivesLoading(true);
      setDrivesError(null);
      Promise.all([
        getDrives(selectedYear, selectedWeek, selectedGame.home_team, apiKey),
        getDrives(selectedYear, selectedWeek, selectedGame.away_team, apiKey),
      ])
        .then(([homeDrives, awayDrives]) => {
          const combined: Drive[] = [...homeDrives, ...awayDrives];
          // Prefer strict filtering when game_id present
          const hasGameIds = combined.some((d) => d.game_id != null);
          const filtered = hasGameIds
            ? combined.filter((d) => d.game_id === selectedGame.id)
            : // fallback: unique by drive id
              combined.filter(
                (d, idx, arr) =>
                  arr.findIndex((x) => x.id === d.id) === idx,
              );
          setDrives(filtered);
        })
        .catch((err) => {
          console.error(err);
          setDrivesError((err as Error).message || "Failed to load drives");
        })
        .finally(() => setDrivesLoading(false));
    } else {
      setDrives([]);
    }
  }, [selectedYear, selectedWeek, selectedGame, apiKey]);

  useEffect(() => {
    if (selectedYear && selectedWeek && selectedGame && apiKey) {
      setPlaysLoading(true);
      setPlaysError(null);
      getPlayStats(selectedYear, selectedWeek, selectedGame.id, apiKey)
        .then((data) => setPlays(data))
        .catch((err) => {
          console.error(err);
          setPlaysError((err as Error).message || "Failed to load plays");
        })
        .finally(() => setPlaysLoading(false));
    } else {
      setPlays([]);
    }
  }, [selectedYear, selectedWeek, selectedGame, apiKey]);

  if (!selectedYear || !selectedWeek || !selectedGame) return null;

  return (
    <div className="mt-6 text-gray-800">
      <h2 className="text-2xl font-display mb-2">Drives & Plays</h2>
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">Drives</h3>
          {drivesLoading && (
            <p className="text-sm animate-pulse">Loading drives...</p>
          )}
          {!drivesLoading && drivesError && (
            <p className="text-sm text-red-600">{drivesError}</p>
          )}
          {!drivesLoading && !drivesError && drives.length === 0 && (
            <p className="text-sm italic">No drives loaded.</p>
          )}
          {!drivesLoading && !drivesError && drives.length > 0 && (
            <ul className="text-sm space-y-1 max-h-64 overflow-auto pr-1">
              {drives.map((drive) => (
                <li key={drive.id} className="border-b border-gray-300 pb-1">
                  <span className="font-medium">{drive.offense}</span> start @ yard {drive.start_yardline}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-1">Plays</h3>
          {playsLoading && (
            <p className="text-sm animate-pulse">Loading plays...</p>
          )}
          {!playsLoading && playsError && (
            <p className="text-sm text-red-600">{playsError}</p>
          )}
          {!playsLoading && !playsError && plays.length === 0 && (
            <p className="text-sm italic">No plays loaded.</p>
          )}
          {!playsLoading && !playsError && plays.length > 0 && (
            <ul className="text-sm space-y-1 max-h-64 overflow-auto pr-1">
              {plays.map((play, index) => (
                <li
                  key={`${play.id}-${index}`}
                  onClick={() => setSelectedPlay(play)}
                  className="cursor-pointer hover:bg-gray-300 rounded px-1"
                >
                  {play.play_text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
