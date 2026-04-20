"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import GameContainer from "../components/GameContainer";
import { useCounter } from "../store/store";

// Kept for backward compatibility with existing /board links.
// Renders the unified container (board ↔ game swap via state, no navigation).
const BoardSelectionPage: React.FC = () => {
  const pathname = usePathname();
  const { setCurrentView } = useCounter();

  useEffect(() => {
    const token = pathname.split("/login/")[1];
    if (token && typeof window !== "undefined") {
      localStorage.setItem("token", token);
      console.log("Token saved from board page:", token);
    }
  }, [pathname]);

  useEffect(() => {
    // Ensure we land on the board selection view when this route is hit directly.
    setCurrentView("board");
  }, [setCurrentView]);

  return <GameContainer />;
};

export default BoardSelectionPage;
