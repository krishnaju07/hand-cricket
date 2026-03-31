import { DIFFICULTY } from './constants'

// ── Computer Number Generator ─────────────────────────────────────────────────
/**
 * Generates a computer number based on difficulty and role.
 *
 * @param {string} difficulty - 'easy' | 'medium' | 'hard'
 * @param {number[]} playerHistory - array of numbers the player has played
 * @param {'batting'|'bowling'} computerRole - what the computer is doing this ball
 * @returns {number} 1–6
 */
export function generateComputerNumber(difficulty, playerHistory = [], computerRole = 'bowling') {
  const rand = () => Math.floor(Math.random() * 6) + 1

  if (difficulty === DIFFICULTY.EASY) {
    return rand()
  }

  if (difficulty === DIFFICULTY.MEDIUM) {
    // Slight bias: 15% chance to use smart pick, else random
    if (Math.random() < 0.15 && playerHistory.length >= 3) {
      return smartPick(playerHistory, computerRole)
    }
    return rand()
  }

  if (difficulty === DIFFICULTY.HARD) {
    // 45% chance to use smart pick
    if (Math.random() < 0.45 && playerHistory.length >= 2) {
      return smartPick(playerHistory, computerRole)
    }
    return rand()
  }

  return rand()
}

/**
 * Picks a smart number:
 * - When computer is bowling  → tries to MATCH player's most common number (get them out)
 * - When computer is batting  → tries to AVOID player's most common number (not get out)
 */
function smartPick(playerHistory, computerRole) {
  const freq = Array(7).fill(0)  // index 1–6
  playerHistory.forEach(n => freq[n]++)

  if (computerRole === 'bowling') {
    // Pick the player's most common number
    let maxCount = 0, mostCommon = 1
    for (let n = 1; n <= 6; n++) {
      if (freq[n] > maxCount) { maxCount = freq[n]; mostCommon = n }
    }
    return mostCommon
  } else {
    // Avoid the player's most common number
    let maxCount = 0, mostCommon = 1
    for (let n = 1; n <= 6; n++) {
      if (freq[n] > maxCount) { maxCount = freq[n]; mostCommon = n }
    }
    // Pick a number that is NOT the most common (least used by player)
    let minCount = Infinity, leastCommon = 1
    for (let n = 1; n <= 6; n++) {
      if (n !== mostCommon && freq[n] < minCount) {
        minCount = freq[n]; leastCommon = n
      }
    }
    return leastCommon
  }
}

// ── Coin Flip ─────────────────────────────────────────────────────────────────
export function flipCoin() {
  return Math.random() < 0.5 ? 'heads' : 'tails'
}

// ── Win/Loss Message Builder ──────────────────────────────────────────────────
export function buildResultMessage(result, playerScore, computerScore) {
  const pRuns = playerScore.runs
  const cRuns = computerScore.runs

  if (result === 'player_wins') {
    const margin = pRuns - cRuns
    if (margin === 0) return 'You Won! 🏆'
    return `You Won by ${margin} run${margin === 1 ? '' : 's'}! 🏆`
  }
  if (result === 'computer_wins') {
    const margin = cRuns - pRuns
    return `Computer Won by ${margin} run${margin === 1 ? '' : 's'}! 🤖`
  }
  return "It's a Tie! 🤝"
}

// ── Score helpers ─────────────────────────────────────────────────────────────
export function runsNeeded(target, currentRuns) {
  return Math.max(0, target - currentRuns)
}

export function formatScore(score) {
  return `${score.runs}/${score.wickets}`
}
