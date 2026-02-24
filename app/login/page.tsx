'use client'
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

const LoginPage = () => {
  const router = useRouter();

  useEffect(() => {
    // Redirect to board selection page
    router.replace("/board");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-purple-400">
      <div className="text-white text-xl">Redirecting...</div>
    </div>
  );
};

export default LoginPage;
