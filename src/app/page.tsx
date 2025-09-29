"use client";

import { Game, Play } from "@/types";
import ApiKeyModal from "@/components/ApiKeyModal";
import Selectors from "@/components/Selectors";
import GameSummaryCard from "@/components/GameSummaryCard";
import DrivesAndPlaysList from "@/components/DrivesAndPlaysList";
import { useEffect, useState } from "react";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | undefined>(
    undefined,
  );
  const [selectedWeek, setSelectedWeek] = useState<number>();
  const [selectedGame, setSelectedGame] = useState<Game>();
  const [selectedPlay, setSelectedPlay] = useState<Play>();

  useEffect(() => {
    const apiKey = localStorage.getItem("cfb-api-key");
    if (!apiKey) {
      setIsModalOpen(true);
    }
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24 bg-gray-100">
      {isModalOpen && <ApiKeyModal onClose={handleCloseModal} />}

      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-6xl font-display text-gray-800">
          College Football Dashboard
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full max-w-5xl mt-12">
        <div className="lg:col-span-1 bg-gray-200 p-4 rounded-lg">
          <Selectors
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            selectedWeek={selectedWeek}
            setSelectedWeek={setSelectedWeek}
            selectedGame={selectedGame}
            setSelectedGame={setSelectedGame}
          />
          {selectedGame && (
            <DrivesAndPlaysList
              selectedYear={selectedYear}
              selectedWeek={selectedWeek}
              selectedGame={selectedGame}
              setSelectedPlay={setSelectedPlay}
            />
          )}
        </div>
        <div className="lg:col-span-2 bg-gray-200 p-4 rounded-lg">
          {selectedGame && (
            <GameSummaryCard
              selectedPlay={selectedPlay}
              selectedGameId={selectedGame.id}
            />
          )}
        </div>
      </div>
    </main>
  );
}
