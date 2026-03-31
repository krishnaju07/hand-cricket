import { AnimatePresence, motion } from 'framer-motion'
import { useMultiplayerGame } from './hooks/useMultiplayerGame'
import { PHASE } from './utils/constants'
import HomeScreen    from './components/HomeScreen'
import WaitingScreen from './components/WaitingScreen'
import TossScreen    from './components/TossScreen'
import PlayScreen    from './components/PlayScreen'
import BreakScreen   from './components/BreakScreen'
import ResultScreen  from './components/ResultScreen'

const slide = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22,1,0.36,1] } },
  exit:    { opacity: 0, y: -20, transition: { duration: 0.2 } },
}

export default function App() {
  const {
    state, createRoom, joinRoom, doToss, startPlaying,
    pickNumber, afterBall, startSecondInnings, rematch, goHome,
  } = useMultiplayerGame()

  const { phase } = state

  return (
    <AnimatePresence mode="wait">
      {phase === PHASE.HOME && (
        <motion.div key="home" {...slide}>
          <HomeScreen onCreateRoom={createRoom} onJoinRoom={joinRoom} error={state.error} />
        </motion.div>
      )}

      {(phase === PHASE.WAITING || phase === PHASE.LOBBY) && (
        <motion.div key="wait" {...slide}>
          <WaitingScreen state={state} onCancel={goHome} />
        </motion.div>
      )}

      {(phase === PHASE.TOSS || phase === PHASE.BATTING_ANNOUNCE) && (
        <motion.div key="toss" {...slide}>
          <TossScreen state={state} onDoToss={doToss} onStartPlaying={startPlaying} />
        </motion.div>
      )}

      {phase === PHASE.PLAYING && (
        <motion.div key={`play-${state.innings}`} {...slide}>
          <PlayScreen state={state} onPick={pickNumber} afterBall={afterBall} />
        </motion.div>
      )}

      {phase === PHASE.INNINGS_BREAK && (
        <motion.div key="break" {...slide}>
          <BreakScreen state={state} onContinue={startSecondInnings} />
        </motion.div>
      )}

      {phase === PHASE.RESULT && (
        <motion.div key="result" {...slide}>
          <ResultScreen state={state} onRematch={rematch} onHome={goHome} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
