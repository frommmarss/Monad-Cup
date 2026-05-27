// ──────────────────────────────────────────────────────────
// Monad Cup — Match Engine
// ──────────────────────────────────────────────────────────

export interface TeamStats {
  attack: number;
  defense: number;
  stamina: number;
}

export interface MatchEvent {
  minute: number;
  type: "goal_player" | "goal_cpu" | "save" | "miss" | "card" | "commentary";
  description: string;
}

export interface MatchResult {
  playerScore: number;
  cpuScore: number;
  events: MatchEvent[];
  winner: "player" | "cpu" | "draw";
  playerStats: TeamStats;
  cpuStats: TeamStats;
}

const COMMENTARY_POOL = [
  "The crowd roars as the teams battle for midfield control!",
  "Brilliant passing sequence building up on the right flank!",
  "The manager's tactical setup is being put to the test!",
  "What atmosphere here at the Monad Cup Final!",
  "The defenders hold their ground under immense pressure!",
  "A crunching tackle wins the ball back!",
  "Quick counter-attack developing here!",
  "The fans are on their feet!",
  "Corner kick — danger in the box!",
  "Free kick from a dangerous position!",
  "Both managers pacing the technical area nervously!",
  "Substitution wave refreshing the midfield!",
  "VAR checking for a potential handball...",
  "The pace is relentless in this second half!",
  "Incredible stamina on display from both sides!",
];

/**
 * Generate randomized CPU stats within a balanced budget.
 * CPU gets between 14–20 total points.
 */
export function generateCpuStats(): TeamStats {
  const totalBudget = Math.floor(Math.random() * 7) + 14; // 14-20
  const attack = Math.floor(Math.random() * Math.min(10, totalBudget - 4)) + 2;
  const remaining = totalBudget - attack;
  const defense = Math.floor(Math.random() * Math.min(10, remaining - 2)) + 1;
  const stamina = remaining - defense;

  return {
    attack: Math.min(attack, 10),
    defense: Math.min(defense, 10),
    stamina: Math.min(stamina, 10),
  };
}

/**
 * Simulate a full 90-minute match based on tactical allocations.
 */
export function simulateMatch(
  playerStats: TeamStats,
  cpuStats: TeamStats
): MatchResult {
  const events: MatchEvent[] = [];
  let playerScore = 0;
  let cpuScore = 0;

  // Calculate base scoring probabilities
  const playerAttackPower = playerStats.attack / (playerStats.attack + cpuStats.defense + 1);
  const cpuAttackPower = cpuStats.attack / (cpuStats.attack + playerStats.defense + 1);

  // Stamina factor: affects second half performance (minutes 45-90)
  const playerStaminaFactor = playerStats.stamina / 10;
  const cpuStaminaFactor = cpuStats.stamina / 10;

  // Generate match events at key minutes
  const keyMinutes = [8, 15, 23, 34, 42, 52, 61, 69, 78, 85, 88];
  const commentaryMinutes = [5, 12, 20, 30, 38, 48, 55, 65, 72, 80, 90];

  // Add kick-off
  events.push({
    minute: 1,
    type: "commentary",
    description: "⚽ KICK OFF! The Monad Cup Final is underway!",
  });

  for (const minute of keyMinutes) {
    const isSecondHalf = minute > 45;
    const staminaPenalty = isSecondHalf ? 0.3 : 0;

    // Player attacking chance
    const playerChance =
      playerAttackPower * (isSecondHalf ? 0.7 + playerStaminaFactor * staminaPenalty : 1);
    const cpuChance =
      cpuAttackPower * (isSecondHalf ? 0.7 + cpuStaminaFactor * staminaPenalty : 1);

    const roll = Math.random();

    if (roll < playerChance * 0.6) {
      playerScore++;
      events.push({
        minute,
        type: "goal_player",
        description: `⚽ GOAL!! Your team scores in the ${minute}' minute! Brilliant tactical play!`,
      });
    } else if (roll < playerChance * 0.6 + cpuChance * 0.5) {
      cpuScore++;
      events.push({
        minute,
        type: "goal_cpu",
        description: `😰 GOAL for the opponent in the ${minute}' minute! They found a gap in the defense!`,
      });
    } else if (roll < 0.5) {
      events.push({
        minute,
        type: "save",
        description: `🧤 Great save in the ${minute}' minute! The keeper denies a dangerous shot!`,
      });
    } else if (roll < 0.7) {
      events.push({
        minute,
        type: "miss",
        description: `💨 Shot goes wide in the ${minute}' minute! So close!`,
      });
    }
  }

  // Add commentary events
  const usedCommentary = new Set<number>();
  for (const minute of commentaryMinutes) {
    if (events.some((e) => e.minute === minute)) continue;
    let idx: number;
    do {
      idx = Math.floor(Math.random() * COMMENTARY_POOL.length);
    } while (usedCommentary.has(idx) && usedCommentary.size < COMMENTARY_POOL.length);
    usedCommentary.add(idx);

    events.push({
      minute,
      type: "commentary",
      description: `📣 ${minute}' — ${COMMENTARY_POOL[idx]}`,
    });
  }

  // Half-time
  events.push({
    minute: 45,
    type: "commentary",
    description: `🕐 HALF TIME! Score: You ${playerScore} - ${cpuScore} CPU`,
  });

  // Full-time
  events.push({
    minute: 90,
    type: "commentary",
    description: `🏁 FULL TIME! Final Score: You ${playerScore} - ${cpuScore} CPU`,
  });

  // Sort events by minute
  events.sort((a, b) => a.minute - b.minute);

  const winner: "player" | "cpu" | "draw" =
    playerScore > cpuScore ? "player" : cpuScore > playerScore ? "cpu" : "draw";

  return {
    playerScore,
    cpuScore,
    events,
    winner,
    playerStats,
    cpuStats,
  };
}

/**
 * Monad Testnet Configuration
 */
export const MONAD_TESTNET = {
  chainId: 10143,
  chainIdHex: "0x279F",
  chainName: "Monad Testnet",
  rpcUrl: "https://testnet-rpc.monad.xyz",
  blockExplorerUrl: "https://testnet.monadexplorer.com",
  nativeCurrency: {
    name: "MON",
    symbol: "MON",
    decimals: 18,
  },
};

// Replace with your deployed contract address
export const VICTORY_BADGE_CONTRACT_ADDRESS =
  "0x793E7a57e38A418a0a25FD472Ad96530905241c3";

export const VICTORY_BADGE_ABI = [
  "function mintVictoryBadge(uint256 playerScore, uint256 cpuScore) public",
  "function balanceOf(address owner) view returns (uint256)",
  "function tokenOfOwnerByAddress(address owner) view returns (uint256[])",
  "event VictoryBadgeMinted(address indexed player, uint256 tokenId, uint256 playerScore, uint256 cpuScore)",
];
