import React, { useEffect } from "react";
import BingoBoard from "../components/BingoBoard";
import { usePathname } from "next/navigation";

const MainGate = () => {
  const pathname = usePathname(); // Full path, e.g., /login/4202578281d24d33be7a5b53d39d0685-397753549

  useEffect(() => {
    // Extract the token part
    const token = pathname.split("/login/")[1]; // Get the dynamic token
    if (token) {
      console.log("Extracted Token:", token);
      // Handle your token here
    }
  }, [pathname]);
  return (
    <div>
      <BingoBoard/>
    </div>
  );
};

export default MainGate;
