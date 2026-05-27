'use client';

import { useState, useEffect, useMemo } from 'react';
import { Trophy, XCircle, Minus, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import MintBadge from '@/components/MintBadge';
import type { MatchResult } from '@/lib/gameEngine';

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface ResultScreenProps {
  result: MatchResult;
  onPlayAgain: () => void;
}

/* ------------------------------------------------------------------ */
/*  Confetti helpers                                                   */
/* ------------------------------------------------------------------ */
const CONFETTI_COLORS = [
  '#d4a017', '#f0d060', '#059669', '#34d399',
  '#0ea5e9', '#f87171', '#8b5cf6', '#f59e0b',
];

interface ConfettiPiece {
  id: number;
  left: string;
  color: string;
  delay: string;
  size: number;
  duration: string;
}

function generateConfetti(count: number): ConfettiPiece[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    delay: `${Math.random() * 2}s`,
    size: Math.random() * 8 + 4,
    duration: `${2 + Math.random() * 2}s`,
  }));
}

/* ------------------------------------------------------------------ */
/*  Stagger variants for framer-motion                                 */
/* ------------------------------------------------------------------ */
const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.18, delayChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

/* ------------------------------------------------------------------ */
/*  Stat bar component                                                 */
/* ------------------------------------------------------------------ */
function StatBar({
  label,
  playerValue,
  cpuValue,
  barClass,
}: {
  label: string;
  playerValue: number;
  cpuValue: number;
  barClass: string;
}) {
  const maxStat = 10;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-sm font-medium">
        <span className="text-slate-300 w-14">{playerValue}</span>
        <span className="text-slate-400 uppercase tracking-wider text-xs">
          {label}
        </span>
        <span className="text-slate-300 w-14 text-right">{cpuValue}</span>
      </div>

      <div className="flex items-center gap-2">
        {/* Player bar — grows from right to left */}
        <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden relative">
          <motion.div
            className={`absolute right-0 top-0 h-full rounded-full ${barClass}`}
            initial={{ width: 0 }}
            animate={{ width: `${(playerValue / maxStat) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }}
          />
        </div>

        {/* CPU bar — grows from left to right */}
        <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden relative">
          <motion.div
            className={`absolute left-0 top-0 h-full rounded-full ${barClass} opacity-60`}
            initial={{ width: 0 }}
            animate={{ width: `${(cpuValue / maxStat) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function ResultScreen({ result, onPlayAgain }: ResultScreenProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const isWin = result.winner === 'player';
  const isLoss = result.winner === 'cpu';

  const confettiPieces = useMemo(() => generateConfetti(20), []);

  useEffect(() => {
    if (isWin) {
      setShowConfetti(true);
    }
  }, [isWin]);

  /* ------ result icon + title config -------- */
  const resultConfig = isWin
    ? {
        title: 'VICTORY!',
        titleClass: 'shimmer-text',
        icon: (
          <Trophy
            className="w-16 h-16 text-gold animate-float drop-shadow-[0_0_20px_rgba(212,160,23,0.6)]"
            strokeWidth={1.5}
          />
        ),
        glowColor: 'rgba(212, 160, 23, 0.15)',
      }
    : isLoss
      ? {
          title: 'DEFEAT',
          titleClass: 'text-crimson',
          icon: (
            <XCircle
              className="w-16 h-16 text-crimson drop-shadow-[0_0_15px_rgba(220,38,38,0.4)]"
              strokeWidth={1.5}
            />
          ),
          glowColor: 'rgba(220, 38, 38, 0.1)',
        }
      : {
          title: 'DRAW',
          titleClass: 'text-slate-400',
          icon: (
            <Minus
              className="w-16 h-16 text-slate-400 drop-shadow-[0_0_10px_rgba(148,163,184,0.3)]"
              strokeWidth={1.5}
            />
          ),
          glowColor: 'rgba(148, 163, 184, 0.08)',
        };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/95 backdrop-blur-md overflow-y-auto">
      {/* ─── Confetti Particles ─── */}
      {showConfetti &&
        confettiPieces.map((piece) => (
          <div
            key={piece.id}
            className="fixed top-0 z-50 rounded-sm animate-confetti-fall pointer-events-none"
            style={{
              left: piece.left,
              width: piece.size,
              height: piece.size * 1.4,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
            }}
          />
        ))}

      {/* ─── Content ─── */}
      <motion.div
        className="relative flex flex-col items-center gap-8 w-full max-w-lg px-6 py-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Background radial glow */}
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${resultConfig.glowColor} 0%, transparent 70%)`,
          }}
        />

        {/* ─── Icon ─── */}
        <motion.div variants={itemVariants} className="relative z-10">
          {resultConfig.icon}
        </motion.div>

        {/* ─── Title ─── */}
        <motion.h1
          variants={itemVariants}
          className={`relative z-10 text-5xl sm:text-6xl font-extrabold tracking-tight font-display ${resultConfig.titleClass}`}
        >
          {resultConfig.title}
        </motion.h1>

        {/* ─── Score ─── */}
        <motion.div
          variants={itemVariants}
          className="relative z-10 flex items-center gap-4 text-center"
        >
          <span className="text-slate-400 text-lg font-semibold uppercase tracking-wider">
            YOU
          </span>
          <span className="text-5xl sm:text-7xl font-extrabold text-white animate-score-pop font-display tabular-nums">
            {result.playerScore}
          </span>
          <span className="text-3xl sm:text-4xl text-slate-600 font-light">
            —
          </span>
          <span className="text-5xl sm:text-7xl font-extrabold text-white animate-score-pop font-display tabular-nums">
            {result.cpuScore}
          </span>
          <span className="text-slate-400 text-lg font-semibold uppercase tracking-wider">
            CPU
          </span>
        </motion.div>

        {/* ─── Stats Comparison ─── */}
        <motion.div
          variants={itemVariants}
          className="relative z-10 w-full glass-card p-6"
        >
          <h3 className="text-center text-sm font-semibold text-slate-400 uppercase tracking-widest mb-5">
            Match Stats
          </h3>

          {/* Column headers */}
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold text-gold uppercase tracking-wider">
              You
            </span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              CPU
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <StatBar
              label="Attack"
              playerValue={result.playerStats.attack}
              cpuValue={result.cpuStats.attack}
              barClass="stat-bar-attack"
            />
            <StatBar
              label="Defense"
              playerValue={result.playerStats.defense}
              cpuValue={result.cpuStats.defense}
              barClass="stat-bar-defense"
            />
            <StatBar
              label="Stamina"
              playerValue={result.playerStats.stamina}
              cpuValue={result.cpuStats.stamina}
              barClass="stat-bar-stamina"
            />
          </div>
        </motion.div>

        {/* ─── Mint Badge (win only) ─── */}
        {isWin && (
          <motion.div variants={itemVariants} className="relative z-10 w-full">
            <MintBadge
              playerScore={result.playerScore}
              cpuScore={result.cpuScore}
            />
          </motion.div>
        )}

        {/* ─── Play Again ─── */}
        <motion.button
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          onClick={onPlayAgain}
          className="relative z-10 flex items-center gap-2.5 px-8 py-3.5 rounded-xl border-2 border-gold text-gold font-semibold text-lg
                     transition-colors duration-200 hover:bg-gold/10 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          Play Again
        </motion.button>
      </motion.div>
    </div>
  );
}
