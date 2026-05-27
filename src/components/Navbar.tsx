'use client';

import { Trophy, Wallet, Wifi, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';

interface NavbarProps {
  walletAddress?: string;
  onConnectWallet: () => void;
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export default function Navbar({ walletAddress, onConnectWallet }: NavbarProps) {
  const isConnected = Boolean(walletAddress);

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="glass-card fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3 border-b border-gold/10 rounded-none"
    >
      {/* Left — Logo & Title */}
      <div className="flex items-center gap-3">
        <div className="relative animate-pulse-glow rounded-full p-1.5">
          <Trophy className="h-6 w-6 text-gold drop-shadow-[0_0_6px_rgba(212,160,23,0.6)]" />
        </div>
        <h1 className="shimmer-text text-xl font-bold tracking-wider font-display select-none">
          MONAD CUP
        </h1>
      </div>

      {/* Center — Subtitle */}
      <span className="hidden sm:block text-sm text-slate-400 tracking-wide select-none">
        Tactical Manager
      </span>

      {/* Right — Wallet */}
      <div>
        {isConnected ? (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onConnectWallet}
            className="flex items-center gap-2 rounded-lg bg-emerald/10 border border-emerald/30 px-4 py-2 text-sm font-medium text-emerald-light transition-colors hover:bg-emerald/20"
          >
            <Wifi className="h-4 w-4 text-emerald-light" />
            <span>{truncateAddress(walletAddress!)}</span>
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onConnectWallet}
            className="flex items-center gap-2 rounded-lg border border-gold/40 px-4 py-2 text-sm font-medium text-gold transition-colors hover:bg-gold/20"
          >
            <WifiOff className="h-4 w-4" />
            <span>Connect Wallet</span>
          </motion.button>
        )}
      </div>
    </motion.nav>
  );
}
