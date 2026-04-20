"use client";

import React, { useEffect, useState } from "react";
import CurrentCall from "./CurrentCall";
import PlayerBoard from "./PlayerBoard";
import BingoNumbers from "./BingoNumbers";
import NotifyBoard from "./NotifyBoard";
import { useCounter } from "../store/store";

const GameView: React.FC = () => {
  const {
    finalGameDetails,
    gameRoomState,
    winnerBoard,
    userBoard,
    winner,
    timeLeft,
    won,
    claimBingo,
    calledNumbers,
    resetGameState,
    setCurrentView,
  } = useCounter();

  const [showWinnerModal, setShowWinnerModal] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(5);

  // Check if user has selected a board
  const hasSelectedBoard = userBoard && userBoard > 0;

  // Show winner modal when game is won
  useEffect(() => {
    if (won && winner) {
      setShowWinnerModal(true);
      setCountdown(5);
    }
  }, [won, winner]);

  // Countdown timer for auto-switch back to board selection (state switch, no nav)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showWinnerModal && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (showWinnerModal && countdown === 0) {
      setShowWinnerModal(false);
      resetGameState();
      setCurrentView("board");
    }
    return () => clearTimeout(timer);
  }, [showWinnerModal, countdown, resetGameState, setCurrentView]);

  const handleBingoClick = () => {
    claimBingo();
  };

  const handleLeave = () => {
    resetGameState();
    setCurrentView("board");
  };

  return (
    <div data-testid="game-view" className="min-h-screen main">
      {/* Winner Modal with Countdown */}
      {showWinnerModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            className="bg-white p-4 rounded-lg shadow-lg"
            data-testid="winner-modal"
          >
            <h2 className="text-lg font-bold text-center mb-4 text-green-800">
              {winner} Won The Game
            </h2>
            <NotifyBoard userBoard={winnerBoard} />
            <div className="mt-4 text-center">
              <p className="text-gray-600 text-sm mb-2">
                Returning to board selection in
              </p>
              <div
                className="text-4xl font-bold text-orange-500"
                data-testid="countdown"
              >
                {countdown}
              </div>
            </div>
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
          <span className="font-bold">{gameRoomState?.stake_amount}</span>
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
              <CurrentCall
                calledNumbers={calledNumbers}
                timeLeft={timeLeft}
              />
            </div>
            <div className="">
              {hasSelectedBoard ? (
                <PlayerBoard
                  userBoard={userBoard ?? finalGameDetails?.user_board_number}
                />
              ) : (
                <div className="bg-orange-100 border-2 border-orange-400 rounded-lg p-6 text-center">
                  <p className="text-orange-700 font-bold text-lg mb-2">
                    No Board Selected
                  </p>
                  <p className="text-orange-600">
                    Please wait until the game is finished
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Only show BINGO button and controls if board is selected */}
      {hasSelectedBoard && (
        <>
          <button
            onClick={handleBingoClick}
            data-testid="bingo-btn"
            className="w-full p-2 mt-2 text-2xl font-bold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-lg"
          >
            BINGO!
          </button>

          <div className="flex justify-between w-full px-4 mt-4">
            <button
              data-testid="refresh-game-btn"
              className="px-6 py-2 text-white bg-blue-500 rounded-full sm:px-4 sm:py-1"
            >
              Refresh
            </button>
            <button
              data-testid="leave-btn"
              onClick={handleLeave}
              className="px-6 py-2 text-white bg-orange-500 rounded-full sm:px-4 sm:py-1"
            >
              Leave
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default GameView;
