'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Timer, Circle, SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StadiumBillboards from '@/components/StadiumBillboards';
import type { MatchResult, MatchEvent } from '@/lib/gameEngine';

interface MatchSimulationProps {
  result: MatchResult;
  onMatchComplete: () => void;
}

/* ──────── Ball position presets per event type ──────── */
function getBallPosition(event: MatchEvent | undefined): { x: number; y: number } {
  if (!event) return { x: 50, y: 50 };
  switch (event.type) {
    case 'goal_player':
      return { x: 85 + Math.random() * 10, y: 40 + Math.random() * 20 };
    case 'goal_cpu':
      return { x: 5 + Math.random() * 10, y: 40 + Math.random() * 20 };
    case 'save':
      return { x: Math.random() > 0.5 ? 90 : 10, y: 45 + Math.random() * 10 };
    case 'miss':
      return { x: Math.random() > 0.5 ? 88 : 12, y: 20 + Math.random() * 60 };
    default:
      return { x: 30 + Math.random() * 40, y: 25 + Math.random() * 50 };
  }
}

/* ──────── Event colour helpers ──────── */
function getEventTextColor(type: MatchEvent['type']): string {
  switch (type) {
    case 'goal_player':
      return 'text-emerald-light';
    case 'goal_cpu':
      return 'text-crimson';
    case 'save':
      return 'text-gold';
    case 'miss':
      return 'text-slate-300';
    case 'card':
      return 'text-amber';
    case 'commentary':
    default:
      return 'text-slate-400';
  }
}

function getFlashColor(type: MatchEvent['type']): string | null {
  switch (type) {
    case 'goal_player':
      return 'rgba(5, 150, 105, 0.35)';
    case 'goal_cpu':
      return 'rgba(220, 38, 38, 0.35)';
    default:
      return null;
  }
}

/* ──────── Compute running score up to index ──────── */
function computeScore(events: MatchEvent[], upTo: number) {
  let player = 0;
  let cpu = 0;
  for (let i = 0; i <= upTo && i < events.length; i++) {
    if (events[i].type === 'goal_player') player++;
    if (events[i].type === 'goal_cpu') cpu++;
  }
  return { player, cpu };
}

/* ══════════════════════════════════════════════════════
   Main Component
   ══════════════════════════════════════════════════════ */
export default function MatchSimulation({ result, onMatchComplete }: MatchSimulationProps) {
  const { events } = result;
  const totalEvents = events.length;

  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [flashColor, setFlashColor] = useState<string | null>(null);

  const logRef = useRef<HTMLDivElement>(null);
  const completeCalled = useRef(false);

  /* ── Auto-advance events ── */
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentEventIndex((prev) => {
        if (prev < totalEvents - 1) return prev + 1;
        return prev;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPlaying, totalEvents]);

  /* ── Detect match end ── */
  useEffect(() => {
    if (currentEventIndex >= totalEvents - 1 && !completeCalled.current) {
      setIsPlaying(false);
      completeCalled.current = true;
      const timer = setTimeout(() => {
        onMatchComplete();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentEventIndex, totalEvents, onMatchComplete]);

  /* ── Flash effect on goals ── */
  useEffect(() => {
    const currentEvent = events[currentEventIndex];
    const color = getFlashColor(currentEvent?.type);
    if (color) {
      setFlashColor(color);
      const timer = setTimeout(() => setFlashColor(null), 600);
      return () => clearTimeout(timer);
    }
  }, [currentEventIndex, events]);

  /* ── Auto-scroll commentary log ── */
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [currentEventIndex]);

  /* ── Skip button handler ── */
  const handleSkip = useCallback(() => {
    setCurrentEventIndex(totalEvents - 1);
    setIsPlaying(false);
    if (!completeCalled.current) {
      completeCalled.current = true;
      setTimeout(() => onMatchComplete(), 500);
    }
  }, [totalEvents, onMatchComplete]);

  /* ── Derived state ── */
  const currentEvent = events[currentEventIndex];
  const progress = ((currentEventIndex + 1) / totalEvents) * 100;
  const score = computeScore(events, currentEventIndex);
  const ballPos = getBallPosition(currentEvent);
  const previousEvents = events.slice(0, currentEventIndex);

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-midnight overflow-hidden select-none">
      {/* ── Goal flash overlay ── */}
      <AnimatePresence>
        {flashColor && (
          <motion.div
            key="flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none fixed inset-0 z-50"
            style={{ backgroundColor: flashColor }}
          />
        )}
      </AnimatePresence>

      {/* ── Progress bar ── */}
      <div className="w-full h-1.5 bg-navy z-30">
        <motion.div
          className="h-full bg-gradient-to-r from-gold to-gold-light"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>

      {/* ── Skip button ── */}
      {isPlaying && (
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                     bg-deep-blue/80 border border-slate-700 text-slate-300
                     hover:text-gold hover:border-gold/40 transition-all text-sm backdrop-blur-sm
                     cursor-pointer"
        >
          <SkipForward size={14} />
          Skip Match
        </button>
      )}

      {/* ── Top billboards ── */}
      <StadiumBillboards position="top" />

      {/* ── PITCH ── */}
      <div className="relative flex-1 flex items-center justify-center px-2 py-2">
        <div className="relative w-full max-w-4xl aspect-[2/1] pitch-stripes rounded-xl overflow-hidden border border-pitch-line shadow-2xl">
          {/* Halfway line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-pitch-line -translate-x-1/2" />

          {/* Center circle */}
          <div className="absolute left-1/2 top-1/2 w-24 h-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-pitch-line" />

          {/* Center dot */}
          <div className="absolute left-1/2 top-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pitch-line" />

          {/* Left goal area (penalty box) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[14%] h-[50%] border-r border-t border-b border-pitch-line rounded-r-sm" />
          {/* Left 6-yard box */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[6%] h-[26%] border-r border-t border-b border-pitch-line rounded-r-sm" />

          {/* Right goal area (penalty box) */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[14%] h-[50%] border-l border-t border-b border-pitch-line rounded-l-sm" />
          {/* Right 6-yard box */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[6%] h-[26%] border-l border-t border-b border-pitch-line rounded-l-sm" />

          {/* Corner arcs */}
          <div className="absolute top-0 left-0 w-4 h-4 border-r border-b border-pitch-line rounded-br-full" />
          <div className="absolute top-0 right-0 w-4 h-4 border-l border-b border-pitch-line rounded-bl-full" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-r border-t border-pitch-line rounded-tr-full" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-l border-t border-pitch-line rounded-tl-full" />

          {/* ── Scoreboard overlay ── */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10">
            <div className="flex items-center gap-3 bg-midnight/80 backdrop-blur-md rounded-xl px-6 py-2 border border-gold/20 shadow-lg">
              <span className="text-emerald-light font-display font-bold text-lg tracking-wide">YOU</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={`ps-${score.player}`}
                  initial={{ scale: 1.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className="text-white font-display font-extrabold text-3xl tabular-nums"
                >
                  {score.player}
                </motion.span>
              </AnimatePresence>
              <span className="text-slate-400 font-bold text-xl">—</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={`cs-${score.cpu}`}
                  initial={{ scale: 1.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className="text-white font-display font-extrabold text-3xl tabular-nums"
                >
                  {score.cpu}
                </motion.span>
              </AnimatePresence>
              <span className="text-crimson font-display font-bold text-lg tracking-wide">CPU</span>
            </div>
          </div>

          {/* ── Minute display ── */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
            <div className="flex items-center gap-1.5 bg-midnight/70 backdrop-blur-sm rounded-lg px-3 py-1 border border-slate-700/50">
              <Timer size={13} className="text-gold" />
              <span className="text-gold font-display font-semibold text-sm tabular-nums">
                {currentEvent?.minute}&apos;
              </span>
            </div>
          </div>

          {/* ── Animated ball ── */}
          <motion.div
            className="absolute z-20 pointer-events-none"
            animate={{
              left: `${ballPos.x}%`,
              top: `${ballPos.y}%`,
            }}
            transition={{
              type: 'spring',
              stiffness: 80,
              damping: 18,
              mass: 0.8,
            }}
            style={{ transform: 'translate(-50%, -50%)' }}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              className="text-2xl drop-shadow-lg"
            >
              ⚽
            </motion.div>
          </motion.div>

          {/* ── Goal net flash effect on pitch ── */}
          <AnimatePresence>
            {currentEvent?.type === 'goal_player' && (
              <motion.div
                key={`goal-p-${currentEventIndex}`}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-5xl"
              >
                🎉
              </motion.div>
            )}
            {currentEvent?.type === 'goal_cpu' && (
              <motion.div
                key={`goal-c-${currentEventIndex}`}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-5xl"
              >
                😰
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Bottom billboards ── */}
      <StadiumBillboards position="bottom" />

      {/* ── Commentary ticker ── */}
      <div className="w-full bg-navy/90 backdrop-blur-sm border-t border-slate-700/50">
        {/* Current event */}
        <div className="px-4 py-3 min-h-[56px] flex items-center">
          <AnimatePresence mode="wait">
            {currentEvent && (
              <motion.div
                key={currentEventIndex}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="flex items-center gap-3 w-full"
              >
                <span className="shrink-0 flex items-center justify-center w-9 h-9 rounded-lg bg-deep-blue border border-slate-700 font-display font-bold text-xs text-gold tabular-nums">
                  {currentEvent.minute}&apos;
                </span>
                <p className={`font-display text-sm md:text-base font-medium leading-snug ${getEventTextColor(currentEvent.type)}`}>
                  {currentEvent.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Previous events log */}
        <div
          ref={logRef}
          className="max-h-32 overflow-y-auto border-t border-slate-800/60 px-4 py-1.5 space-y-1"
        >
          {previousEvents.map((evt, i) => (
            <div
              key={`log-${i}`}
              className="flex items-start gap-2 opacity-50 hover:opacity-80 transition-opacity"
            >
              <span className="shrink-0 text-[11px] font-display font-semibold text-slate-600 tabular-nums w-7 text-right">
                {evt.minute}&apos;
              </span>
              <p className={`text-xs leading-relaxed ${getEventTextColor(evt.type)}`}>
                {evt.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
