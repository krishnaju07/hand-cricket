import { motion } from 'framer-motion'
import styles from './InningsBreak.module.css'

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function InningsBreak({ state, onContinue }) {
  const { batting, innings, playerScore, computerScore, target } = state
  // Who just finished batting in first innings
  const firstBatter = batting
  const secondBatter = batting === 'player' ? 'computer' : 'player'
  const firstScore = batting === 'player' ? playerScore : computerScore
  const secondNeed = target

  return (
    <div className={styles.wrapper}>
      <motion.div
        className={styles.card}
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={fadeUp} className={styles.badge}>
          Innings Break
        </motion.div>

        <motion.div variants={fadeUp} className={styles.icon}>🏟️</motion.div>

        <motion.h2 variants={fadeUp} className={styles.heading}>
          1st Innings Complete
        </motion.h2>

        {/* First innings summary */}
        <motion.div variants={fadeUp} className={styles.summaryCard}>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>
              {firstBatter === 'player' ? '🧑 Your score' : '🤖 CPU score'}
            </span>
            <span className={styles.summaryScore}>
              {firstScore.runs}/{firstScore.wickets}
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>Balls faced</span>
            <span className={styles.summaryValue}>{firstScore.balls}</span>
          </div>
        </motion.div>

        {/* Target */}
        <motion.div variants={fadeUp} className={styles.targetBox}>
          <span className={styles.targetLabel}>
            {secondBatter === 'player' ? '🏏 Your target' : '🎯 CPU target'}
          </span>
          <motion.span
            className={styles.targetNum}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.5 }}
          >
            {target}
          </motion.span>
          <span className={styles.targetSub}>
            {secondBatter === 'player'
              ? 'runs to win this match'
              : 'runs the CPU needs to win'}
          </span>
        </motion.div>

        <motion.p variants={fadeUp} className={styles.hint}>
          {secondBatter === 'player'
            ? '🏏 You\'ll bat in the 2nd innings'
            : '⚾ You\'ll bowl in the 2nd innings'}
        </motion.p>

        <motion.button
          variants={fadeUp}
          className={styles.continueBtn}
          onClick={onContinue}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          Start 2nd Innings ▶
        </motion.button>
      </motion.div>
    </div>
  )
}
