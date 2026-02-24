"use client";
import React, { useEffect, useState } from "react";
import BingoBoard from "../components/BingoBoard";
import CurrentCall from "../components/CurrentCall";
import PlayerBoard from "../components/PlayerBoard";
import BingoNumbers from "../components/BingoNumbers";
import BingoButton from "../components/BingoButton";
import GameHeader from "../components/Header";
import { useCounter } from "../store/store";
import { useRouter } from "next/navigation";
import NotifyBoard from "../components/NotifyBoard";

const GamePage: React.FC = () => {
  const {
    finalGameDetails,
    gameRoomState,
    reload,
    winnerBoard,
    userBoard,
    winner,
    stakeAmount,
    telegramId,
    timeLeft,
    won,
    claimBingo,
    calledNumbers,
    receivedMessages,
    selectedBoardNumbers,
    startGame,
  } = useCounter();
  const router = useRouter();
  const [isUserInteracted, setIsUserInteracted] = useState<boolean>(false);
  const reloads = () => {
    setIsUserInteracted((prev) => !prev);
  };
  const redirectToGames = () => {
    router.push(`/?telegram_id=${telegramId}&stake_amount=${stakeAmount}`);
    reloads();
  };

  return (
    <div className="min-h-screen main">
      {isUserInteracted && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <h2 className="text-lg font-bold text-center mb-4 text-green-800">
              {winner} Won The Game
            </h2>
            <NotifyBoard userBoard={winnerBoard} />
            <button
              onClick={redirectToGames}
              className="w-full mt-4 p-2 text-lg font-bold text-white bg-blue-600 rounded"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-between p-4 header rounded-lg mb-4 text-center text-xs sm:text-sm">
        <div className="flex flex-col">
          <span>Game</span>
          <span className="font-bold">29407</span>
        </div>
        <div className="flex flex-col">
          <span>Bonus</span>
          <span className="font-bold">Active</span>
        </div>
        <div className="flex flex-col">
          <span>Derash</span>
          <span className="font-bold">{finalGameDetails?.win_amount}</span>
        </div>
        <div className="flex flex-col">
          <span>Players</span>
          <span className="font-bold">
            {finalGameDetails?.number_of_players}
          </span>
        </div>
        <div className="flex flex-col">
          <span>Bet</span>
          <span className="font-bold">
            {gameRoomState?.stake_amount}
          </span>
        </div>
        <div className="flex flex-col">
          <span>Call</span>
          <span className="font-bold">{calledNumbers?.length}</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row justify-between">
        <div className="flex justify-between space-x-2 h-full w-full">
          <div className="">
            <BingoNumbers calledNumbers={calledNumbers} />
          </div>
          <div className="flex flex-col justify-between mb-4 w-full">
            <div className="flex flex-col items-center justify-center">
              <CurrentCall calledNumbers={calledNumbers} timeLeft={timeLeft} />
            </div>
            <div className="">
              <PlayerBoard
                userBoard={userBoard ?? finalGameDetails?.user_board_number}
              />
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={reloads}
        className="w-full p-2 mt-2 text-2xl font-bold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-lg"
      >
        BINGO!
      </button>

      <div className="flex justify-between w-full px-4 mt-4">
        <button className="px-6 py-2 text-white bg-blue-500 rounded-full sm:px-4 sm:py-1">
          Refresh
        </button>
        <button className="px-6 py-2 text-white bg-orange-500 rounded-full sm:px-4 sm:py-1">
          Leave
        </button>
      </div>
    </div>
  );
};

export default GamePage;
