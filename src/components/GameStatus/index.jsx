import { motion, AnimatePresence } from 'framer-motion'
import { BALL_PHASE } from '../../utils/constants'
import styles from './GameStatus.module.css'

export default function GameStatus({ batting, innings, target, currentBall, difficulty }) {
  const isPlayerBatting = batting === 'player'

  let statusText = ''
  let statusClass = styles.neutral

  if (currentBall.ballPhase === BALL_PHASE.IDLE) {
    statusText = isPlayerBatting
      ? '🏏 You are batting'
      : '⚾ You are bowling'
    statusClass = isPlayerBatting ? styles.batting : styles.bowling
  } else if (currentBall.ballPhase === BALL_PHASE.PICKED) {
    statusText = isPlayerBatting ? 'Shot played! Revealing…' : 'Ball bowled! Revealing…'
    statusClass = styles.revealing
  } else if (currentBall.ballPhase === BALL_PHASE.REVEALING || currentBall.ballPhase === BALL_PHASE.REVEALED) {
    if (currentBall.isOut) {
      statusText = isPlayerBatting ? '💥 OUT! You are dismissed!' : '🎉 Computer is OUT!'
      statusClass = styles.out
    } else {
      const runs = isPlayerBatting ? currentBall.playerNum : currentBall.computerNum
      statusText = `${runs === 6 ? '🔥 SIX!' : runs === 4 ? '🚀 FOUR!' : '✅ Good shot!'} +${runs}`
      statusClass = styles.runs
    }
  }

  return (
    <div className={styles.wrapper}>
      <AnimatePresence mode="wait">
        <motion.div
          key={statusText}
          className={`${styles.status} ${statusClass}`}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
        >
          {statusText}
        </motion.div>
      </AnimatePresence>

      {/* Difficulty indicator */}
      <div className={styles.meta}>
        <span className={styles.diffLabel}>
          {difficulty === 'easy' ? '🟢' : difficulty === 'medium' ? '🟡' : '🔴'} {difficulty}
        </span>
        {innings === 2 && target && (
          <span className={styles.inningsLabel}>2nd Innings · Target {target}</span>
        )}
      </div>
    </div>
  )
}
