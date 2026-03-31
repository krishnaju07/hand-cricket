import { motion } from 'framer-motion'
import { getTeam } from '../../utils/teams'
import styles from './ResultScreen.module.css'

export default function ResultScreen({ state, onRematch, onHome }) {
  const { me, opponent, myScore, opScore, winner } = state
  const myTeam = getTeam(me?.teamId)
  const opTeam = getTeam(opponent?.teamId)
  const won = winner === 'me'
  const tie = winner === 'tie'

  return (
    <div className={styles.root} style={{ background: won ? 'linear-gradient(160deg,#0a2e1a,#0d4a28)' : tie ? 'linear-gradient(160deg,#1a1a0d,#2e2a0a)' : 'linear-gradient(160deg,#2e0a0a,#1a0505)' }}>
      <motion.div
        className={styles.banner}
        initial={{ scale: 0.5, opacity: 0, y: -40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, delay: 0.1 }}
      >
        <div className={styles.bannerIcon}>{won ? '🏆' : tie ? '🤝' : '💀'}</div>
        <div className={styles.bannerText}>
          {won ? 'YOU WON!' : tie ? 'IT\'S A TIE!' : 'YOU LOST'}
        </div>
      </motion.div>

      <motion.div
        className={styles.scoreCard}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {winner === 'me' && <div className={styles.crown}>👑</div>}
        <div className={styles.scorePair}>
          <ScoreCol name={me?.name} team={myTeam} score={myScore} winner={won} />
          <ScoreCol name={opponent?.name} team={opTeam} score={opScore} winner={!won && !tie} />
        </div>
      </motion.div>

      <motion.div
        className={styles.actions}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
      >
        <button className={styles.rematchBtn} onClick={onRematch}>Play Again</button>
        <button className={styles.homeBtn} onClick={onHome}>Home</button>
      </motion.div>
    </div>
  )
}

function ScoreCol({ name, team, score, winner }) {
  return (
    <div className={`${styles.scoreCol} ${winner ? styles.scoreColWinner : ''}`}>
      <div className={styles.scoreEmoji}>{team?.emoji}</div>
      <div className={styles.scoreName}>{name?.toUpperCase()}</div>
      <div className={styles.scoreNum}>{score} <span className={styles.scoreLabel}>runs</span></div>
    </div>
  )
}
