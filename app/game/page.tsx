"use client";

import React, { useEffect } from "react";
import GameContainer from "../components/GameContainer";
import { useCounter } from "../store/store";

// Kept for backward compatibility with existing /game links.
// Renders the unified container (board ↔ game swap via state, no navigation).
const GamePage: React.FC = () => {
  const { setCurrentView } = useCounter();

  useEffect(() => {
    setCurrentView("game");
  }, [setCurrentView]);

  return <GameContainer />;
};

export default GamePage;
