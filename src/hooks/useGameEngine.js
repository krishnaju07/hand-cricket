import { useReducer, useCallback, useRef, useEffect } from 'react'
import { GAME_PHASES, BALL_PHASE, GAME_RESULT, MAX_WICKETS } from '../utils/constants'
import { generateComputerNumber, flipCoin } from '../utils/gameLogic'

// ── Initial State ─────────────────────────────────────────────────────────────
const EMPTY_SCORE = { runs: 0, wickets: 0, balls: 0 }

const initialState = {
  phase: GAME_PHASES.START,
  difficulty: 'medium',

  toss: {
    playerChoice: null,   // 'heads' | 'tails'
    result: null,         // 'heads' | 'tails'
    winner: null,         // 'player' | 'computer'
  },

  innings: 1,                    // 1 or 2
  batting: null,                 // 'player' | 'computer' — who is batting NOW

  playerScore: { ...EMPTY_SCORE },
  computerScore: { ...EMPTY_SCORE },

  target: null,                  // set after 1st innings ends

  currentBall: {
    playerNum: null,
    computerNum: null,
    isOut: false,
    ballPhase: BALL_PHASE.IDLE,
  },

  playerHistory: [],             // numbers player has played (for AI)
  gameResult: null,              // GAME_RESULT.*

  matchHistory: [],              // array of past match results
}

// ── Reducer ───────────────────────────────────────────────────────────────────
function gameReducer(state, action) {
  switch (action.type) {

    // ── Navigation ────────────────────────────────────────────────────────────
    case 'START_GAME': {
      return {
        ...initialState,
        phase: GAME_PHASES.TOSS,
        difficulty: action.difficulty || state.difficulty,
        matchHistory: state.matchHistory,  // preserve history across games
      }
    }

    case 'RESTART': {
      return {
        ...initialState,
        difficulty: state.difficulty,
        matchHistory: state.matchHistory,
      }
    }

    // ── Toss ──────────────────────────────────────────────────────────────────
    case 'TOSS_PICK': {
      const result = flipCoin()
      const winner = result === action.choice ? 'player' : 'computer'
      return {
        ...state,
        phase: GAME_PHASES.TOSS_RESULT,
        toss: { playerChoice: action.choice, result, winner },
      }
    }

    case 'TOSS_DONE': {
      // If player won: move to TOSS_CHOICE (bat or bowl)
      // If computer won: auto-decide (computer always bats first if it wins)
      if (state.toss.winner === 'player') {
        return { ...state, phase: GAME_PHASES.TOSS_CHOICE }
      } else {
        // Computer wins toss → computer bats first
        return {
          ...state,
          phase: GAME_PHASES.PLAYING,
          innings: 1,
          batting: 'computer',
        }
      }
    }

    case 'CHOOSE_BAT_BOWL': {
      // action.choice: 'bat' | 'bowl'
      const batting = action.choice === 'bat' ? 'player' : 'computer'
      return {
        ...state,
        phase: GAME_PHASES.PLAYING,
        innings: 1,
        batting,
      }
    }

    // ── Gameplay ──────────────────────────────────────────────────────────────
    case 'PLAY_BALL': {
      const { playerNum } = action
      const computerRole = state.batting === 'player' ? 'bowling' : 'batting'
      const computerNum = generateComputerNumber(
        state.difficulty,
        state.playerHistory,
        computerRole
      )
      const isOut = playerNum === computerNum

      let newPlayerScore = { ...state.playerScore }
      let newComputerScore = { ...state.computerScore }

      if (state.batting === 'player') {
        newPlayerScore = {
          ...newPlayerScore,
          balls: newPlayerScore.balls + 1,
          runs: isOut ? newPlayerScore.runs : newPlayerScore.runs + playerNum,
          wickets: isOut ? newPlayerScore.wickets + 1 : newPlayerScore.wickets,
        }
      } else {
        // Computer is batting
        newComputerScore = {
          ...newComputerScore,
          balls: newComputerScore.balls + 1,
          runs: isOut ? newComputerScore.runs : newComputerScore.runs + computerNum,
          wickets: isOut ? newComputerScore.wickets + 1 : newComputerScore.wickets,
        }
      }

      return {
        ...state,
        playerScore: newPlayerScore,
        computerScore: newComputerScore,
        playerHistory: [...state.playerHistory, playerNum],
        currentBall: {
          playerNum,
          computerNum,
          isOut,
          ballPhase: BALL_PHASE.PICKED,
        },
      }
    }

    case 'REVEAL_BALL': {
      return {
        ...state,
        currentBall: { ...state.currentBall, ballPhase: BALL_PHASE.REVEALING },
      }
    }

    case 'BALL_DONE': {
      const isPlayerBatting = state.batting === 'player'
      const isOut = state.currentBall.isOut

      // Check if innings over (wicket fell or target exceeded)
      if (isOut) {
        if (state.innings === 1) {
          // End of first innings → set target
          const firstInningsRuns = isPlayerBatting
            ? state.playerScore.runs
            : state.computerScore.runs
          return {
            ...state,
            phase: GAME_PHASES.INNINGS_BREAK,
            target: firstInningsRuns + 1,
            currentBall: { ...state.currentBall, ballPhase: BALL_PHASE.REVEALED },
          }
        } else {
          // End of second innings → determine result
          return endGame(state)
        }
      }

      // Check if target reached (second innings only)
      if (state.innings === 2 && state.target !== null) {
        const currentRuns = isPlayerBatting
          ? state.playerScore.runs
          : state.computerScore.runs
        if (currentRuns >= state.target) {
          return endGame(state)
        }
      }

      // Normal ball — just reset ballPhase to REVEALED
      return {
        ...state,
        currentBall: { ...state.currentBall, ballPhase: BALL_PHASE.REVEALED },
      }
    }

    case 'NEXT_BALL': {
      return {
        ...state,
        currentBall: {
          playerNum: null,
          computerNum: null,
          isOut: false,
          ballPhase: BALL_PHASE.IDLE,
        },
      }
    }

    // ── Second Innings ────────────────────────────────────────────────────────
    case 'START_SECOND_INNINGS': {
      const newBatting = state.batting === 'player' ? 'computer' : 'player'
      return {
        ...state,
        phase: GAME_PHASES.PLAYING,
        innings: 2,
        batting: newBatting,
        playerHistory: [],
        currentBall: {
          playerNum: null,
          computerNum: null,
          isOut: false,
          ballPhase: BALL_PHASE.IDLE,
        },
      }
    }

    // ── Difficulty ────────────────────────────────────────────────────────────
    case 'SET_DIFFICULTY': {
      return { ...state, difficulty: action.difficulty }
    }

    default:
      return state
  }
}

// ── Helper: end game, determine result ───────────────────────────────────────
function endGame(state) {
  const isPlayerBatting = state.batting === 'player'
  const pRuns = state.playerScore.runs
  const cRuns = state.computerScore.runs

  let gameResult
  if (pRuns > cRuns) {
    gameResult = GAME_RESULT.PLAYER_WINS
  } else if (cRuns > pRuns) {
    gameResult = GAME_RESULT.COMPUTER_WINS
  } else {
    gameResult = GAME_RESULT.TIE
  }

  const historyEntry = {
    id: Date.now(),
    playerRuns: pRuns,
    computerRuns: cRuns,
    result: gameResult,
    date: new Date().toLocaleDateString(),
  }

  return {
    ...state,
    phase: GAME_PHASES.RESULT,
    gameResult,
    currentBall: { ...state.currentBall, ballPhase: BALL_PHASE.REVEALED },
    matchHistory: [historyEntry, ...state.matchHistory].slice(0, 10),
  }
}

// ── Custom Hook ───────────────────────────────────────────────────────────────
export function useGameEngine() {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  const revealTimerRef = useRef(null)

  // Clear timers on unmount
  useEffect(() => {
    return () => { if (revealTimerRef.current) clearTimeout(revealTimerRef.current) }
  }, [])

  // ── Actions ────────────────────────────────────────────────────────────────
  const startGame = useCallback((difficulty) => {
    dispatch({ type: 'START_GAME', difficulty })
  }, [])

  const restart = useCallback(() => {
    dispatch({ type: 'RESTART' })
  }, [])

  const tossPick = useCallback((choice) => {
    dispatch({ type: 'TOSS_PICK', choice })
  }, [])

  const tossDone = useCallback(() => {
    dispatch({ type: 'TOSS_DONE' })
  }, [])

  const chooseBatBowl = useCallback((choice) => {
    dispatch({ type: 'CHOOSE_BAT_BOWL', choice })
  }, [])

  const playBall = useCallback((playerNum) => {
    // Only allow play when ball is idle
    dispatch({ type: 'PLAY_BALL', playerNum })
    // After a brief pause, reveal computer number
    revealTimerRef.current = setTimeout(() => {
      dispatch({ type: 'REVEAL_BALL' })
      // After reveal animation, finalize ball result
      revealTimerRef.current = setTimeout(() => {
        dispatch({ type: 'BALL_DONE' })
        // After showing result, auto-reset for next ball
        revealTimerRef.current = setTimeout(() => {
          dispatch({ type: 'NEXT_BALL' })
        }, 1200)
      }, 700)
    }, 400)
  }, [])

  const startSecondInnings = useCallback(() => {
    dispatch({ type: 'START_SECOND_INNINGS' })
  }, [])

  const setDifficulty = useCallback((difficulty) => {
    dispatch({ type: 'SET_DIFFICULTY', difficulty })
  }, [])

  return {
    state,
    actions: {
      startGame,
      restart,
      tossPick,
      tossDone,
      chooseBatBowl,
      playBall,
      startSecondInnings,
      setDifficulty,
    },
  }
}
