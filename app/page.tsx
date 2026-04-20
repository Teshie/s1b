"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import GameContainer from "./components/GameContainer";

// Single-page entry: renders the board/game container directly.
// No router.replace — removes the "Loading..." flash users used to see.
const HomePage: React.FC = () => {
  const pathname = usePathname();

  useEffect(() => {
    const token = pathname.split("/login/")[1];
    if (token && typeof window !== "undefined") {
      localStorage.setItem("token", token);
      console.log("Token saved from landing:", token);
    }
  }, [pathname]);

  return <GameContainer />;
};

export default HomePage;
