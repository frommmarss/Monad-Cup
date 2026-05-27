'use client';

import { useState, useCallback } from 'react';
import { Swords, Shield, Zap, Lock, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

interface TacticalDashboardProps {
  onLockTactics: (stats: { attack: number; defense: number; stamina: number }) => void;
}

interface StatConfig {
  key: 'attack' | 'defense' | 'stamina';
  label: string;
  description: string;
  icon: typeof Swords;
  colorClass: string;
  iconColor: string;
  barClass: string;
  glowColor: string;
}

const TOTAL_BUDGET = 20;
const MAX_STAT = 10;
const MIN_STAT = 0;

const INITIAL_STATS = { attack: 4, defense: 4, stamina: 4 };

const STAT_CONFIGS: StatConfig[] = [
  {
    key: 'attack',
    label: 'Attack',
    description: 'Offensive power',
    icon: Swords,
    colorClass: 'text-crimson',
    iconColor: '#dc2626',
    barClass: 'stat-bar-attack',
    glowColor: 'rgba(220, 38, 38, 0.4)',
  },
  {
    key: 'defense',
    label: 'Defense',
    description: 'Defensive strength',
    icon: Shield,
    colorClass: 'text-sky',
    iconColor: '#0ea5e9',
    barClass: 'stat-bar-defense',
    glowColor: 'rgba(14, 165, 233, 0.4)',
  },
  {
    key: 'stamina',
    label: 'Stamina',
    description: 'Late-game endurance',
    icon: Zap,
    colorClass: 'text-emerald',
    iconColor: '#059669',
    barClass: 'stat-bar-stamina',
    glowColor: 'rgba(5, 150, 105, 0.4)',
  },
];

export default function TacticalDashboard({ onLockTactics }: TacticalDashboardProps) {
  const [stats, setStats] = useState(INITIAL_STATS);

  const remaining = TOTAL_BUDGET - stats.attack - stats.defense - stats.stamina;
  const allAllocated = remaining === 0;

  const adjustStat = useCallback(
    (key: 'attack' | 'defense' | 'stamina', delta: number) => {
      setStats((prev) => {
        const currentRemaining = TOTAL_BUDGET - prev.attack - prev.defense - prev.stamina;
        const newValue = prev[key] + delta;

        if (newValue < MIN_STAT || newValue > MAX_STAT) return prev;
        if (delta > 0 && currentRemaining <= 0) return prev;

        return { ...prev, [key]: newValue };
      });
    },
    []
  );

  const resetStats = useCallback(() => {
    setStats(INITIAL_STATS);
  }, []);

  const handleLock = useCallback(() => {
    if (allAllocated) {
      onLockTactics(stats);
    }
  }, [allAllocated, onLockTactics, stats]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="glass-card w-full max-w-xl mx-auto p-6 sm:p-8"
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-widest shimmer-text font-display">
          TACTICAL SETUP
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Distribute your points wisely&nbsp;&middot;&nbsp;
          <span
            className={
              remaining === 0
                ? 'text-emerald-light font-semibold'
                : 'text-gold-light font-semibold'
            }
          >
            {remaining}
          </span>{' '}
          point{remaining !== 1 ? 's' : ''} remaining
        </p>
      </div>

      {/* ── Stat Rows ──────────────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        {STAT_CONFIGS.map((cfg, i) => {
          const Icon = cfg.icon;
          const value = stats[cfg.key];
          const canDecrease = value > MIN_STAT;
          const canIncrease = value < MAX_STAT && remaining > 0;

          return (
            <motion.div
              key={cfg.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 * i }}
              className="rounded-xl bg-navy/60 border border-white/5 p-4 hover:border-gold/20 transition-colors duration-300"
            >
              {/* Top row: icon + label + controls */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-lg"
                    style={{
                      background: `${cfg.glowColor.replace('0.4', '0.12')}`,
                      boxShadow: `0 0 12px ${cfg.glowColor}`,
                    }}
                  >
                    <Icon size={20} color={cfg.iconColor} />
                  </div>

                  <div>
                    <span className={`font-semibold text-base ${cfg.colorClass}`}>
                      {cfg.label}
                    </span>
                    <p className="text-xs text-slate-400 leading-tight">{cfg.description}</p>
                  </div>
                </div>

                {/* ── +/- Controls ── */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canDecrease}
                    onClick={() => adjustStat(cfg.key, -1)}
                    className="w-8 h-8 flex items-center justify-center rounded-md bg-deep-blue border border-white/10 text-slate-300 font-bold text-lg transition-all duration-150 hover:border-gold/40 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-white/10 disabled:hover:text-slate-300"
                    aria-label={`Decrease ${cfg.label}`}
                  >
                    −
                  </button>

                  <motion.span
                    key={value}
                    initial={{ scale: 1.35, color: cfg.iconColor }}
                    animate={{ scale: 1, color: '#e8e8f0' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    className="w-8 text-center font-bold text-xl font-display tabular-nums"
                  >
                    {value}
                  </motion.span>

                  <button
                    type="button"
                    disabled={!canIncrease}
                    onClick={() => adjustStat(cfg.key, 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-md bg-deep-blue border border-white/10 text-slate-300 font-bold text-lg transition-all duration-150 hover:border-gold/40 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-white/10 disabled:hover:text-slate-300"
                    aria-label={`Increase ${cfg.label}`}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* ── Stat Bar ── */}
              <div className="relative h-3 rounded-full bg-deep-blue/80 overflow-hidden">
                <motion.div
                  className={`absolute inset-y-0 left-0 rounded-full ${cfg.barClass}`}
                  initial={false}
                  animate={{ width: `${(value / MAX_STAT) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  style={{
                    boxShadow: value > 0 ? `0 0 10px ${cfg.glowColor}` : 'none',
                  }}
                />
                {/* Tick marks */}
                <div className="absolute inset-0 flex">
                  {Array.from({ length: MAX_STAT - 1 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex-1 border-r border-white/10 last:border-r-0"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Budget Summary ─────────────────────────────────────── */}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Budget&nbsp;
          <span className="text-white font-semibold">
            {stats.attack + stats.defense + stats.stamina}
          </span>
          &nbsp;/&nbsp;{TOTAL_BUDGET}
        </span>
        <span className="flex gap-3 text-[11px]">
          <span className="text-crimson">ATK {stats.attack}</span>
          <span className="text-sky">DEF {stats.defense}</span>
          <span className="text-emerald">STA {stats.stamina}</span>
        </span>
      </div>

      {/* ── Action Buttons ─────────────────────────────────────── */}
      <div className="mt-6 flex flex-col gap-3">
        {/* Lock-In Button */}
        <motion.button
          type="button"
          disabled={!allAllocated}
          onClick={handleLock}
          whileHover={allAllocated ? { scale: 1.02 } : {}}
          whileTap={allAllocated ? { scale: 0.97 } : {}}
          className="relative w-full py-3 px-6 rounded-xl font-bold text-base tracking-wide text-midnight flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden"
          style={{
            background: allAllocated
              ? 'linear-gradient(135deg, #d4a017 0%, #f0d060 50%, #d4a017 100%)'
              : 'linear-gradient(135deg, #475569 0%, #334155 100%)',
          }}
        >
          {/* shimmer overlay when active */}
          {allAllocated && (
            <motion.div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
                backgroundSize: '200% 100%',
              }}
              animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
            />
          )}
          <Lock size={18} />
          Lock In Tactics
        </motion.button>

        {/* Reset Button */}
        <button
          type="button"
          onClick={resetStats}
          className="w-full py-2.5 px-6 rounded-xl border border-white/10 bg-transparent text-slate-400 text-sm font-medium flex items-center justify-center gap-2 hover:border-gold/30 hover:text-white transition-all duration-200"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>
    </motion.div>
  );
}
