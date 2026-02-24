'use client'
import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const MainGate = () => {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Extract the token part and save it
    const token = pathname.split("/login/")[1];
    if (token && typeof window !== "undefined") {
      localStorage.setItem("token", token);
      console.log("Token saved to localStorage:", token);
    }
    // Redirect to board selection page
    router.replace("/board");
  }, [pathname, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-purple-400">
      <div className="text-white text-xl">Loading...</div>
    </div>
  );
};

export default MainGate;
