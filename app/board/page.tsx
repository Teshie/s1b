"use client";

import React, { useState, useEffect } from "react";
import boards from "../data/board.json";
import { useRouter, usePathname } from "next/navigation";
import { useCounter } from "../store/store";

const BoardSelectionPage: React.FC = () => {
  const [currentBoard, setCurrentBoard] = useState<Array<
    Array<string | number>
  > | null>(null);
  const [showGameStartedModal, setShowGameStartedModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingBoardNumber, setPendingBoardNumber] = useState<number | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  
  const {
    gameRoomState,
    telegramId,
    stakeAmount,
    selectedBoardNumbers,
    setBoardNumber,
    setPlayerBoard,
    reconnectWebSocket,
    isGameStarted,
    errorMessege,
  } = useCounter();

  // Handle token extraction from URL (authentication)
  useEffect(() => {
    const token = pathname.split("/login/")[1];
    if (token && typeof window !== "undefined") {
      localStorage.setItem("token", token);
      console.log("Token saved from board page:", token);
    }
  }, [pathname]);

  const handleBoardClick = (boardNumber: number) => {
    setBoardNumber(boardNumber);
    setCurrentBoard(boards[boardNumber - 1]);
    setPendingBoardNumber(boardNumber);
    
    // Validate: Check if game has already started
    if (isGameStarted) {
      // Game already started - show message and redirect to game
      setShowGameStartedModal(true);
    } else {
      // Game not started - show confirmation modal
      setShowConfirmModal(true);
    }
  };

  const confirmBoardSelection = () => {
    if (pendingBoardNumber !== null) {
      setPlayerBoard(pendingBoardNumber);
      router.push(`/game?telegram_id=${telegramId}&stake_amount=${stakeAmount}`);
    }
    setShowConfirmModal(false);
  };

  const cancelBoardSelection = () => {
    setShowConfirmModal(false);
    setPendingBoardNumber(null);
    setCurrentBoard(null);
  };

  const goToGame = () => {
    setShowGameStartedModal(false);
    router.push(`/game?telegram_id=${telegramId}&stake_amount=${stakeAmount}`);
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-purple-400">
      <div className="mb-4 bg-purple-700 w-full rounded-b-xl">
        <div className="flex mt-2 text-black justify-around items-center space-x-4 mb-4">
          <div className="text-center w-24 bg-white rounded-full p-1">
            <p className="text-sm">Balance</p>
            <p className="text-sm font-bold">-</p>
          </div>
          <div className="text-center w-24 bg-white rounded-full p-1">
            <p className="text-sm">Stake</p>
            <p className="text-sm font-bold">{gameRoomState?.stake_amount}</p>
          </div>
          <div className="text-center w-24 bg-white rounded-full p-1">
            <p className="text-sm">Start in</p>
            <p className="text-sm font-bold">
              {gameRoomState?.time_left ?? "Wait"}
            </p>
          </div>
        </div>
      </div>

      <h2 className="text-white text-lg font-bold mb-4">Select Your Board</h2>

      <div className="grid grid-cols-10 gap-2 sm:grid-cols-5">
        {boards.map((_, index) => {
          const boardNumber = index + 1;
          const isSelected = selectedBoardNumbers.includes(boardNumber);
          return (
            <button
              key={index}
              data-testid={`board-btn-${boardNumber}`}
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

      {currentBoard && !showConfirmModal && !showGameStartedModal && (
        <div className="grid grid-cols-5 gap-1 mt-4">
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

      <div className="flex justify-center w-full px-4 mt-4">
        <button
          data-testid="refresh-btn"
          onClick={reconnectWebSocket}
          className="px-6 py-2 text-white bg-blue-500 rounded-full sm:px-4 sm:py-1"
        >
          Refresh
        </button>
      </div>

      {/* Game Already Started Modal */}
      {showGameStartedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96" data-testid="game-started-modal">
            <h2 className="text-lg font-bold mb-4 text-center text-orange-600">
              Game In Progress
            </h2>
            <p className="text-sm text-center mb-4 text-gray-700">
              Game is already started. Wait until the game is finished or join to watch.
            </p>
            {currentBoard && (
              <div className="grid grid-cols-5 gap-1 my-2">
                <div className="col-span-5 text-center font-bold text-gray-800">B I N G O</div>
                {currentBoard.flat().map((number, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-center w-8 h-8 text-sm bg-purple-200 rounded-md shadow-md text-gray-800"
                  >
                    {number === "FREE" ? "F" : number}
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-around mt-6">
              <button
                data-testid="stay-btn"
                onClick={() => setShowGameStartedModal(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded"
              >
                Stay Here
              </button>
              <button
                data-testid="go-to-game-btn"
                onClick={goToGame}
                className="px-4 py-2 bg-green-500 text-white rounded"
              >
                Go to Game
              </button>
            </div>
          </div>
        </div>
      )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Board Selection Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96" data-testid="confirm-modal">
            <h2 className="text-lg font-bold mb-4 text-center text-gray-800">
              Confirm Board Selection
            </h2>
            <p className="text-sm text-center mb-4 text-gray-600">
              Are you sure you want to play with this board?
            </p>
            {currentBoard && (
              <div className="grid grid-cols-5 gap-1 my-2">
                <div className="col-span-5 text-center font-bold text-gray-800">B I N G O</div>
                {currentBoard.flat().map((number, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-center w-8 h-8 text-sm bg-purple-200 rounded-md shadow-md text-gray-800"
                  >
                    {number === "FREE" ? "F" : number}
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-around mt-6">
              <button
                data-testid="cancel-btn"
                onClick={cancelBoardSelection}
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Cancel
              </button>
              <button
                data-testid="confirm-btn"
                onClick={confirmBoardSelection}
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

export default BoardSelectionPage;
