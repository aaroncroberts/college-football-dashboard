import { useState, useEffect } from "react";
import { getAdvancedBoxScore, getTeams } from "@/lib/api";
import { BoxScore, Play, Team } from "@/types";
import PlayImage from "./PlayImage";
import Image from "next/image";

interface GameSummaryCardProps {
  selectedPlay?: Play;
  selectedGameId?: number;
}

export default function GameSummaryCard({
  selectedPlay,
  selectedGameId,
}: GameSummaryCardProps) {
  const gameId = selectedGameId ?? null;
  const [boxScore, setBoxScore] = useState<BoxScore | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [advancedUnavailable, setAdvancedUnavailable] = useState(false);

  useEffect(() => {
    const storedApiKey = localStorage.getItem("cfb-api-key");
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
  }, []);

  useEffect(() => {
    if (apiKey) {
      getTeams(apiKey)
        .then((data) => {
          setTeams(data);
        })
        .catch((err) => {
          console.error(err.info);
        });
    }
  }, [apiKey]);

  useEffect(() => {
    if (gameId && apiKey) {
      getAdvancedBoxScore(gameId, apiKey)
        .then((data) => {
          if (data === null) {
            // Advanced stats not available (400 from API translated to null)
            setAdvancedUnavailable(true);
            setBoxScore(null);
          } else {
            setBoxScore(data);
            setAdvancedUnavailable(false);
          }
        })
        .catch((err) => {
          console.error(err);
        });
    }
  }, [gameId, apiKey]);

  if (teams.length === 0) {
    return (
      <div className="bg-gray-200 p-4 rounded-lg">
        <h2 className="text-2xl font-display text-gray-800">Game Summary</h2>
        <p className="text-gray-800">Loading...</p>
      </div>
    );
  }

  if (advancedUnavailable && gameId) {
    return (
      <div className="bg-gray-200 p-4 rounded-lg">
        <h2 className="text-2xl font-display text-gray-800">Game Summary</h2>
        <p className="text-gray-800 text-sm italic">
          Advanced box score not available for this game.
        </p>
        {selectedPlay && <div className="mt-4"><PlayImage play={selectedPlay} /></div>}
      </div>
    );
  }

  if (!boxScore) {
    return (
      <div className="bg-gray-200 p-4 rounded-lg">
        <h2 className="text-2xl font-display text-gray-800">Game Summary</h2>
        <p className="text-gray-800">Loading...</p>
      </div>
    );
  }

  const homeTeam =
    teams.find((t) => t.id === boxScore.teams[0].team_id) ??
    teams.find((t) => t.school === boxScore.teams[0].school);
  const awayTeam =
    teams.find((t) => t.id === boxScore.teams[1].team_id) ??
    teams.find((t) => t.school === boxScore.teams[1].school);

  return (
    <div className="rounded-lg overflow-hidden">
      <div
        className="grid grid-cols-2 text-white"
        style={{
          background: `linear-gradient(to right, ${homeTeam?.color || "#000000"} 50%, ${awayTeam?.color || "#000000"} 50%)`,
        }}
      >
        <div className="p-4 flex flex-col items-center">
          <Image
            src={homeTeam?.logos[0] || ""}
            alt={homeTeam?.school || ""}
            width={96}
            height={96}
            className="mb-4"
          />
          <p className="text-xl font-bold">{boxScore.teams[0].school}</p>
          <p className="text-4xl font-bold">{boxScore.teams[0].points}</p>
        </div>
        <div className="p-4 flex flex-col items-center">
          <Image
            src={awayTeam?.logos[0] || ""}
            alt={awayTeam?.school || ""}
            width={96}
            height={96}
            className="mb-4"
          />
          <p className="text-xl font-bold">{boxScore.teams[1].school}</p>
          <p className="text-4xl font-bold">{boxScore.teams[1].points}</p>
        </div>
      </div>
      <div className="p-4">
        {selectedPlay && <PlayImage play={selectedPlay} />}
      </div>
    </div>
  );
}
