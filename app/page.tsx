"use client"; // <-- Add this line

// app/page.tsx
import { Suspense } from "react";
import BingoBoard from "./components/BingoBoard";
import RandomNumber from "./components/RandomNumber";
import WebSocketDemo from "./components/WebSocketDemo";

const HomePage: React.FC = () => {
  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <BingoBoard  />
      </Suspense>
    </div>
  );
};

export default HomePage;
