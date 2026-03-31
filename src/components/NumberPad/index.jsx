import { motion } from 'framer-motion'
import NumberButton from '../NumberButton'
import { NUMBERS, BALL_PHASE } from '../../utils/constants'
import styles from './NumberPad.module.css'

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
}

export default function NumberPad({ onPlay, currentBall, batting, disabled }) {
  const isIdle = currentBall.ballPhase === BALL_PHASE.IDLE
  const canPlay = isIdle && !disabled

  const roleLabel = batting === 'player'
    ? 'Pick your shot'
    : 'Pick a delivery'

  return (
    <div className={styles.wrapper}>
      <p className={styles.label}>{roleLabel}</p>
      <motion.div
        className={styles.grid}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {NUMBERS.map(n => (
          <NumberButton
            key={n}
            number={n}
            disabled={!canPlay}
            isSelected={currentBall.playerNum === n && currentBall.ballPhase !== BALL_PHASE.IDLE}
            isOut={currentBall.playerNum === n && currentBall.isOut && currentBall.ballPhase === BALL_PHASE.REVEALING}
            onClick={onPlay}
          />
        ))}
      </motion.div>
    </div>
  )
}
