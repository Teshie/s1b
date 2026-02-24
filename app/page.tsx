"use client";

// app/page.tsx - Landing page redirects to board selection
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const HomePage: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Extract token if coming from login URL pattern
    const token = pathname.split("/login/")[1];
    if (token && typeof window !== "undefined") {
      localStorage.setItem("token", token);
      console.log("Token saved from landing:", token);
    }
    // Redirect to board selection as the main entry point
    router.replace("/board");
  }, [router, pathname]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-purple-400">
      <div className="text-white text-xl">Loading...</div>
    </div>
  );
};

export default HomePage;
