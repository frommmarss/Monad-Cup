"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import TacticalDashboard from "@/components/TacticalDashboard";
import MatchSimulation from "@/components/MatchSimulation";
import ResultScreen from "@/components/ResultScreen";
import {
  type TeamStats,
  type MatchResult,
  generateCpuStats,
  simulateMatch,
  MONAD_TESTNET,
} from "@/lib/gameEngine";

type GamePhase = "tactics" | "match" | "result";

export default function Home() {
  const [phase, setPhase] = useState<GamePhase>("tactics");
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | undefined>();

  const handleLockTactics = useCallback((playerStats: TeamStats) => {
    const cpuStats = generateCpuStats();
    const result = simulateMatch(playerStats, cpuStats);
    setMatchResult(result);
    setPhase("match");
  }, []);

  const handleMatchComplete = useCallback(() => {
    setPhase("result");
  }, []);

  const handlePlayAgain = useCallback(() => {
    setMatchResult(null);
    setPhase("tactics");
  }, []);

  const handleConnectWallet = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) return;
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
      }
    } catch {
      console.error("Wallet connection failed");
    }
  }, []);

  return (
    <main className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Background ambient effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet/3 rounded-full blur-3xl" />
      </div>

      <Navbar
        walletAddress={walletAddress}
        onConnectWallet={handleConnectWallet}
      />

      {/* Main content area */}
      <div className="flex-1 relative z-10 pt-20">
        <AnimatePresence mode="wait">
          {phase === "tactics" && (
            <motion.div
              key="tactics"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="flex flex-col items-center justify-center min-h-[calc(100vh-5rem)] px-4 py-8"
            >
              {/* Hero Section */}
              <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-center mb-8"
              >
                <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-3">
                  <span className="shimmer-text">MONAD CUP</span>
                </h1>
                <p className="text-slate-400 text-lg md:text-xl max-w-xl mx-auto">
                  Allocate your tactical points wisely. Outsmart the CPU.
                  <br />
                  <span className="text-gold/80">
                    Win and mint your Victory Badge on-chain.
                  </span>
                </p>
              </motion.div>

              <TacticalDashboard onLockTactics={handleLockTactics} />

              {/* Footer info */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-8 text-center text-slate-600 text-sm"
              >
                Powered by{" "}
                <span className="text-violet font-semibold">
                  Monad Testnet
                </span>{" "}
                · Chain ID {MONAD_TESTNET.chainId}
              </motion.div>
            </motion.div>
          )}

          {phase === "match" && matchResult && (
            <motion.div
              key="match"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="min-h-[calc(100vh-5rem)]"
            >
              <MatchSimulation
                result={matchResult}
                onMatchComplete={handleMatchComplete}
              />
            </motion.div>
          )}

          {phase === "result" && matchResult && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="min-h-[calc(100vh-5rem)]"
            >
              <ResultScreen
                result={matchResult}
                onPlayAgain={handlePlayAgain}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
