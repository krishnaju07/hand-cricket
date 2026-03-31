import { motion } from 'framer-motion'
import { DIFFICULTY, DIFFICULTY_LABELS } from '../../utils/constants'
import styles from './StartScreen.module.css'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
}
const item = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function StartScreen({ difficulty, matchHistory, onStart, onSetDifficulty }) {
  return (
    <div className={styles.wrapper}>
      <motion.div
        className={styles.card}
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Hero */}
        <motion.div variants={item} className={styles.hero}>
          <motion.div
            className={styles.emoji}
            animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            🏏
          </motion.div>
          <h1 className={styles.title}>Hand Cricket</h1>
          <p className={styles.subtitle}>The classic finger game, now digital</p>
        </motion.div>

        {/* Difficulty picker */}
        <motion.div variants={item} className={styles.section}>
          <p className={styles.sectionLabel}>Select Difficulty</p>
          <div className={styles.diffRow}>
            {Object.values(DIFFICULTY).map(d => (
              <button
                key={d}
                className={`${styles.diffBtn} ${difficulty === d ? styles.diffActive : ''}`}
                onClick={() => onSetDifficulty(d)}
              >
                {DIFFICULTY_LABELS[d]}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Play button */}
        <motion.div variants={item}>
          <motion.button
            className={styles.playBtn}
            onClick={() => onStart(difficulty)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <span>Play vs Computer</span>
            <span className={styles.playArrow}>▶</span>
          </motion.button>
        </motion.div>

        {/* How to play */}
        <motion.div variants={item} className={styles.howTo}>
          <p className={styles.howToTitle}>How to Play</p>
          <div className={styles.rules}>
            <div className={styles.rule}>
              <span className={styles.ruleIcon}>👆</span>
              <span>Pick a number 1–6 each ball</span>
            </div>
            <div className={styles.rule}>
              <span className={styles.ruleIcon}>❌</span>
              <span>If your number matches the computer's → OUT!</span>
            </div>
            <div className={styles.rule}>
              <span className={styles.ruleIcon}>🏆</span>
              <span>Score more runs than the opponent to win</span>
            </div>
          </div>
        </motion.div>

        {/* Match history */}
        {matchHistory.length > 0 && (
          <motion.div variants={item} className={styles.historySection}>
            <p className={styles.sectionLabel}>Recent Matches</p>
            <div className={styles.historyList}>
              {matchHistory.slice(0, 5).map(m => (
                <div key={m.id} className={styles.historyItem}>
                  <span className={
                    m.result === 'player_wins' ? styles.win :
                    m.result === 'computer_wins' ? styles.loss : styles.tie
                  }>
                    {m.result === 'player_wins' ? 'W' : m.result === 'computer_wins' ? 'L' : 'T'}
                  </span>
                  <span className={styles.historyScore}>
                    You {m.playerRuns} – {m.computerRuns} CPU
                  </span>
                  <span className={styles.historyDate}>{m.date}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
