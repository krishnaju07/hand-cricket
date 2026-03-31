import { motion } from 'framer-motion'
import styles from './ScoreBoard.module.css'

export default function ScoreBoard({ playerScore, computerScore, innings, target, batting }) {
  const isInnings2 = innings === 2
  const runsNeeded = target ? Math.max(0, target - (batting === 'player' ? playerScore.runs : computerScore.runs)) : null

  return (
    <div className={styles.board}>
      {/* Innings badge */}
      <div className={styles.inningsBadge}>
        <span>Innings {innings}</span>
        {isInnings2 && target && (
          <span className={styles.targetBadge}>Target: {target}</span>
        )}
      </div>

      {/* Score rows */}
      <div className={styles.scores}>
        <ScoreEntry
          label="You"
          icon="🧑"
          score={playerScore}
          isBatting={batting === 'player'}
        />
        <div className={styles.divider}>VS</div>
        <ScoreEntry
          label="CPU"
          icon="🤖"
          score={computerScore}
          isBatting={batting === 'computer'}
          flip
        />
      </div>

      {/* Runs needed */}
      {isInnings2 && runsNeeded !== null && (
        <motion.p
          className={styles.runsNeeded}
          key={runsNeeded}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          {runsNeeded === 0
            ? '🎯 Scores level!'
            : `Need ${runsNeeded} more run${runsNeeded === 1 ? '' : 's'}`}
        </motion.p>
      )}
    </div>
  )
}

function ScoreEntry({ label, icon, score, isBatting, flip }) {
  return (
    <div className={`${styles.entry} ${flip ? styles.flip : ''}`}>
      <div className={styles.entryLabel}>
        {icon} {label}
        {isBatting && <span className={styles.battingDot} />}
      </div>
      <div className={styles.entryScore}>
        <motion.span
          className={styles.runs}
          key={score.runs}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        >
          {score.runs}
        </motion.span>
        <span className={styles.sep}>/</span>
        <span className={styles.wickets}>{score.wickets}</span>
      </div>
      <div className={styles.balls}>{score.balls} balls</div>
    </div>
  )
}
