"use client";

import React, { useEffect, useState } from "react";
import boards from "../data/board.json";
import { useRouter, useSearchParams } from "next/navigation";
import { useCounter } from "../store/store";

interface BingoBoardProps {
  wallet: number;
  activeGame: number;
  stake: number;
}

const BingoBoard: React.FC = ({}) => {
  const [currentBoard, setCurrentBoard] = useState<Array<
    Array<string | number>
  > | null>(null);
  const [showModal, setShowModal] = useState(false); // State to toggle the modal
  const router = useRouter();
  const {
    roomData,
    userBoard,
    telegramId,
    stakeAmount,
    selectedBoardNumbers,
    startGame,
    setBoardNumber,
    reconnectWebSocket,
    subscribeToGameRoom,
  } = useCounter();

  const handleBoardClick = (boardNumber: number) => {
    setBoardNumber(boardNumber);
    setCurrentBoard(boards[boardNumber - 1]); // Set the selected board data
  };
  // Use a flag to reload only once when the component is mounted
  useEffect(() => {
    const reloadKey = "bingoBoardReloaded";

    if (!sessionStorage.getItem(reloadKey)) {
      sessionStorage.setItem(reloadKey, "true");
      window.location.reload(); // Reload the page
    }
  }, []);

  const handleStartGameClick = () => {
    setShowModal(true); // Show the modal
  };

  const confirmStartGame = () => {
    router.push(`/game?telegram_id=${telegramId}&stake_amount=${stakeAmount}`);
    startGame();
  };

  const cancelStartGame = () => {
    setShowModal(false); // Hide the modal
  };
  const stakes = Object.entries(roomData ?? {}).map(([stake, details]) => ({
    stake: `${stake} birr`,
    active: details.starts_in ?? "Ready",
    possibleWin: details.win_amount > 0 ? `${details.win_amount} Birr` : "-",
    playing: details.eligible,
  }));

  return (
    <div className="flex flex-col items-center min-h-screen bg-purple-400">
      <div className="w-full max-w-4xl mx-auto  bg-purple-900 text-white rounded-lg shadow-lg p-6">
        <h1 className="text-center text-2xl font-bold mb-6">
          Please Choose Your Stake
        </h1>
        <div className="bg-orange-600 mb-2 p-1 rounded-t-lg shadow-md flex justify-between items-center">
          <div className="text-lg font-semibold">Stake</div>
          <div className="text-lg font-semibold">Active</div>
          <div className="text-lg font-semibold"> Win</div>
          <div className="text-lg font-semibold">Join</div>
          <div className="text-lg font-semibold"></div>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {stakes?.map((stake, index) => (
            <div
              key={index}
              className=" gap-2 bg-teal-800 p-2 rounded-lg shadow-md flex justify-between items-center"
            >
              <div className="text-lg font-bold">{stake.stake}</div>
              <div
                className={`text-sm ${
                  stake.active === "None"
                    ? "text-gray-400"
                    : stake.active === "Playing"
                    ? "text-orange-400 font-bold"
                    : "text-orange-400"
                }`}
              >
                {stake.active}
              </div>
              <div className="text-sm">
                <span className="font-semibold"> Win:</span> {stake.possibleWin}
              </div>
              <button
                onClick={() => subscribeToGameRoom(parseInt(stake.stake))}
                className="bg-yellow-500 text-purple-900 px-4 py-2 rounded-lg font-semibold"
                disabled={!stake.playing}
              >
                Join »
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="mb-4 mt-2 sr-only">
        <div className="flex text-black justify-around items-center space-x-4 mb-4">
          <div className="text-center w-24 bg-white rounded-full p-1">
            <p className="text-sm">Wallet</p>
            <p className="text-sm font-bold">{0}</p>
          </div>
          <div className="text-center w-24 bg-white rounded-full p-1">
            <p className="text-sm">Active Game</p>
            <p className="text-sm font-bold">{0}</p>
          </div>
          <div className="text-center w-24 bg-white rounded-full p-1">
            <p className="text-sm">userBoard</p>
            <p className="text-sm font-bold">{userBoard}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-10 gap-2 sm:grid-cols-5 sr-only">
        {boards.map((_, index) => {
          const boardNumber = index + 1;
          const isSelected = selectedBoardNumbers.includes(boardNumber);
          return (
            <button
              key={index}
              onClick={() => handleBoardClick(boardNumber)}
              className={`flex items-center justify-center w-7 h-7 text-lg font-bold rounded-md shadow-md sm:w-8 sm:h-8 ${
                isSelected ? "bg-red-500 text-white" : "bg-purple-300"
              }`}
              disabled={isSelected}
            >
              {boardNumber}
            </button>
          );
        })}
      </div>

      {currentBoard && (
        <div className="grid grid-cols-5 gap-1 mt-4 sr-only">
          {currentBoard.flat().map((number, index) => (
            <div
              key={index}
              className="flex items-center justify-center w-5 h-5 text-sm bg-purple-300 rounded-md shadow-md"
            >
              {number === "FREE" ? "F" : number}
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between w-full px-4 mt-4 sr-only">
        <button
          onClick={reconnectWebSocket}
          className="px-6 py-2 text-white bg-blue-500 rounded-full sm:px-4 sm:py-1"
        >
          Refresh
        </button>
        <button
          onClick={handleStartGameClick}
          className="px-6 py-2 text-white bg-orange-500 rounded-full sm:px-4 sm:py-1"
        >
          Start Game
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-lg font-bold mb-4 text-center">
              Confirm Start
            </h2>
            <p className="text-sm text-center mb-4">
              Are you sure you want to start the game with the selected board?
            </p>
            <div className="grid grid-cols-5 gap-1 my-2">
              <div className="col-span-5 text-center font-bold">B I N G O</div>
              {currentBoard?.flat().map((number, index) => (
                <div
                  key={index}
                  className="flex items-center justify-center w-8 h-8 text-sm bg-purple-200 rounded-md shadow-md"
                >
                  {number === "FREE" ? "F" : number}
                </div>
              ))}
            </div>
            <div className="flex justify-around mt-6">
              <button
                onClick={cancelStartGame}
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={confirmStartGame}
                className="px-4 py-2 bg-green-500 text-white rounded"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="mt-4 text-sm">© Arada Bingo 2024</p>
    </div>
  );
};

export default BingoBoard;
