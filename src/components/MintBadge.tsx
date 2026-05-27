'use client';

import { useState } from 'react';
import { Wallet, ExternalLink, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { ethers } from 'ethers';
import {
  MONAD_TESTNET,
  VICTORY_BADGE_CONTRACT_ADDRESS,
  VICTORY_BADGE_ABI,
} from '@/lib/gameEngine';

interface MintBadgeProps {
  playerScore: number;
  cpuScore: number;
}

type MintStatus = 'idle' | 'connecting' | 'switching_network' | 'minting' | 'success' | 'error';

export default function MintBadge({ playerScore, cpuScore }: MintBadgeProps) {
  const [status, setStatus] = useState<MintStatus>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  async function connectAndMint() {
    try {
      // Reset previous error state
      setErrorMessage(null);
      setTxHash(null);

      // Check for MetaMask / injected wallet
      if (typeof window === 'undefined' || !window.ethereum) {
        setErrorMessage('Please install MetaMask to mint your Victory Badge.');
        setStatus('error');
        return;
      }

      // --- Step 1: Connect wallet ---
      setStatus('connecting');
      const accounts: string[] = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        setErrorMessage('No accounts found. Please unlock MetaMask and try again.');
        setStatus('error');
        return;
      }

      setWalletAddress(accounts[0]);

      // --- Step 2: Ensure correct network ---
      const chainId: string = await window.ethereum.request({
        method: 'eth_chainId',
      });

      if (chainId !== MONAD_TESTNET.chainIdHex) {
        setStatus('switching_network');

        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: MONAD_TESTNET.chainIdHex }],
          });
        } catch (switchError: unknown) {
          // If the chain hasn't been added yet (error code 4902), add it
          const err = switchError as { code?: number };
          if (err.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: MONAD_TESTNET.chainIdHex,
                  chainName: MONAD_TESTNET.chainName,
                  rpcUrls: [MONAD_TESTNET.rpcUrl],
                  blockExplorerUrls: [MONAD_TESTNET.blockExplorerUrl],
                  nativeCurrency: MONAD_TESTNET.nativeCurrency,
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }

      // --- Step 3: Create provider, signer, and contract ---
      setStatus('minting');

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        VICTORY_BADGE_CONTRACT_ADDRESS,
        VICTORY_BADGE_ABI,
        signer,
      );

      // --- Step 4: Send the mint transaction ---
      const tx = await contract.mintVictoryBadge(playerScore, cpuScore);

      // --- Step 5: Wait for confirmation ---
      await tx.wait();

      setTxHash(tx.hash);
      setStatus('success');
    } catch (error: unknown) {
      console.error('Minting error:', error);

      // Extract a user-friendly message
      let message = 'An unexpected error occurred during minting.';

      if (error instanceof Error) {
        if (error.message.includes('user rejected') || error.message.includes('ACTION_REJECTED')) {
          message = 'Transaction was rejected by the user.';
        } else if (error.message.includes('insufficient funds')) {
          message = 'Insufficient MON balance for gas fees. Get testnet MON from the faucet.';
        } else {
          message = error.message.length > 120
            ? error.message.slice(0, 120) + '…'
            : error.message;
        }
      }

      setErrorMessage(message);
      setStatus('error');
    }
  }

  function handleTryAgain() {
    setStatus('idle');
    setErrorMessage(null);
    setTxHash(null);
  }

  const explorerTxUrl = txHash
    ? `${MONAD_TESTNET.blockExplorerUrl}/tx/${txHash}`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`glass-card p-6 sm:p-8 border border-gold/30 ${
        status === 'idle' ? 'animate-glow-ring' : ''
      }`}
    >
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold font-display text-gold-light mb-2">
          🏆 Mint Victory Badge
        </h3>
        <p className="text-slate-400 text-sm">
          Claim your on-chain proof of victory on Monad Testnet
        </p>
      </div>

      {/* Score preview */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <div className="text-center">
          <span className="text-xs text-slate-400 uppercase tracking-wider">You</span>
          <p className="text-3xl font-bold text-emerald-light">{playerScore}</p>
        </div>
        <span className="text-slate-600 text-lg font-bold">vs</span>
        <div className="text-center">
          <span className="text-xs text-slate-400 uppercase tracking-wider">CPU</span>
          <p className="text-3xl font-bold text-crimson-light">{cpuScore}</p>
        </div>
      </div>

      {/* Wallet address badge */}
      {walletAddress && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center gap-2 mb-4 text-xs text-slate-400"
        >
          <Wallet className="w-3 h-3" />
          <span>
            {walletAddress.slice(0, 6)}…{walletAddress.slice(-4)}
          </span>
        </motion.div>
      )}

      {/* --- Action area --- */}
      <div className="flex flex-col items-center gap-4">
        {/* Idle state */}
        {status === 'idle' && (
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={connectAndMint}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl
              bg-gradient-to-r from-gold-dark via-gold to-gold-light
              text-midnight font-bold text-sm tracking-wide
              shadow-lg shadow-gold/20
              hover:shadow-gold/40 hover:brightness-110
              transition-all duration-200 cursor-pointer"
          >
            <Wallet className="w-5 h-5" />
            Connect Wallet &amp; Mint
          </motion.button>
        )}

        {/* Connecting state */}
        {status === 'connecting' && (
          <button
            disabled
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl
              bg-deep-blue text-slate-300 font-semibold text-sm cursor-not-allowed"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            Connecting…
          </button>
        )}

        {/* Switching network state */}
        {status === 'switching_network' && (
          <button
            disabled
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl
              bg-deep-blue text-slate-300 font-semibold text-sm cursor-not-allowed"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            Switching to Monad…
          </button>
        )}

        {/* Minting state */}
        {status === 'minting' && (
          <button
            disabled
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl
              bg-deep-blue text-slate-300 font-semibold text-sm cursor-not-allowed"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            Minting Badge…
          </button>
        )}

        {/* Success state */}
        {status === 'success' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full flex flex-col items-center gap-3"
          >
            <div
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl
                bg-emerald/20 border border-emerald-light/30 text-emerald-light font-semibold text-sm"
            >
              <CheckCircle className="w-5 h-5" />
              Badge Minted!
            </div>

            {explorerTxUrl && (
              <a
                href={explorerTxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-gold hover:text-gold-light
                  transition-colors underline underline-offset-2"
              >
                View on Monad Explorer
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </motion.div>
        )}

        {/* Error state */}
        {status === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full flex flex-col items-center gap-3"
          >
            <div
              className="w-full flex items-center gap-2 px-4 py-3 rounded-xl
                bg-crimson/10 border border-crimson/30 text-crimson-light text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleTryAgain}
              className="px-6 py-2 rounded-xl bg-deep-blue border border-slate-700
                text-slate-300 text-sm font-semibold
                hover:border-gold/40 hover:text-gold-light
                transition-all duration-200 cursor-pointer"
            >
              Try Again
            </motion.button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
