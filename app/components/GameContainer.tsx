"use client";

import React from "react";
import { useCounter } from "../store/store";
import BoardSelectionView from "./BoardSelectionView";
import GameView from "./GameView";

/**
 * Single mounted container that swaps between the board-selection UI
 * and the game UI based on `currentView` state in the store.
 *
 * This replaces the previous Next.js route-level navigation between
 * `/board` and `/game`, eliminating the intermediate loading flash
 * and keeping WebSocket + game state perfectly in sync across views.
 */
const GameContainer: React.FC = () => {
  const { currentView } = useCounter();

  return currentView === "game" ? <GameView /> : <BoardSelectionView />;
};

export default GameContainer;
