import { motion, AnimatePresence } from 'framer-motion'
import { BALL_PHASE } from '../../utils/constants'
import styles from './BallReveal.module.css'

export default function BallReveal({ currentBall, batting }) {
  const { playerNum, computerNum, isOut, ballPhase } = currentBall
  const isIdle = ballPhase === BALL_PHASE.IDLE
  const isPickedOrLater = ballPhase !== BALL_PHASE.IDLE
  const showComputer = ballPhase === BALL_PHASE.REVEALING || ballPhase === BALL_PHASE.REVEALED
  const showResult = ballPhase === BALL_PHASE.REVEALED || ballPhase === BALL_PHASE.REVEALING

  const runsScored = batting === 'player' ? playerNum : computerNum

  return (
    <div className={`${styles.reveal} ${isOut && showResult ? styles.outState : ''}`}>
      {/* Idle state */}
      {isIdle && (
        <motion.p
          className={styles.idleText}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {batting === 'player'
            ? '🏏 Pick a number to bat!'
            : '⚾ Pick a number to bowl!'}
        </motion.p>
      )}

      {/* Active ball display */}
      {isPickedOrLater && (
        <motion.div
          className={styles.ballRow}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Player's number */}
          <div className={styles.side}>
            <span className={styles.sideLabel}>
              {batting === 'player' ? '🧑 You' : '🧑 Bowled'}
            </span>
            <motion.div
              className={`${styles.numCard} ${styles.playerCard}`}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              {playerNum}
            </motion.div>
          </div>

          {/* VS divider */}
          <div className={styles.vsLabel}>VS</div>

          {/* Computer's number */}
          <div className={styles.side} style={{ alignItems: 'flex-end' }}>
            <span className={styles.sideLabel}>
              {batting === 'player' ? '🤖 CPU' : '🤖 Batting'}
            </span>
            <AnimatePresence mode="wait">
              {!showComputer ? (
                <motion.div
                  key="hidden"
                  className={`${styles.numCard} ${styles.hiddenCard}`}
                  exit={{ scale: 0.8, opacity: 0 }}
                >
                  ?
                </motion.div>
              ) : (
                <motion.div
                  key="shown"
                  className={`${styles.numCard} ${styles.computerCard} ${isOut ? styles.outCard : ''}`}
                  initial={{ rotateY: 90, scale: 0.5, opacity: 0 }}
                  animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                >
                  {computerNum}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Result label */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            className={styles.resultRow}
            initial={{ opacity: 0, scale: 0.7, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            {isOut ? (
              <span className={styles.outLabel}>OUT! ❌</span>
            ) : (
              <span className={styles.runsLabel}>+{runsScored} run{runsScored === 1 ? '' : 's'} ✅</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating +runs animation */}
      <AnimatePresence>
        {showResult && !isOut && (
          <motion.div
            key={`float-${playerNum}-${computerNum}`}
            className={styles.floatRuns}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -60, scale: 1.5 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          >
            +{runsScored}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
