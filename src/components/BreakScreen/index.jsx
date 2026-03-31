import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { getTeam } from '../../utils/teams'
import styles from './BreakScreen.module.css'

export default function BreakScreen({ state, onContinue }) {
  const { me, opponent, myScore, opScore, batsmanRole } = state
  const nextBatsman = batsmanRole === 'me' ? opponent?.name : me?.name
  const target = batsmanRole === 'me' ? myScore : opScore

  useEffect(() => {
    const t = setTimeout(() => onContinue(), 4000)
    return () => clearTimeout(t)
  }, [onContinue])

  return (
    <div className={styles.root}>
      <motion.div
        className={styles.card}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 180 }}
      >
        <div className={styles.icon}>🔄</div>
        <h2 className={styles.title}>Innings Break</h2>
        <div className={styles.scores}>
          <ScoreChip name={me?.name} score={myScore} team={getTeam(me?.teamId)} batted={batsmanRole === 'me'} />
          <ScoreChip name={opponent?.name} score={opScore} team={getTeam(opponent?.teamId)} batted={batsmanRole !== 'me'} />
        </div>
        <div className={styles.chase}>
          <span className={styles.chaseName}>{nextBatsman}</span> needs{' '}
          <span className={styles.chaseNum}>{target + 1} runs</span> to win
        </div>
        <p className={styles.auto}>Starting next innings...</p>
      </motion.div>
    </div>
  )
}

function ScoreChip({ name, score, team, batted }) {
  return (
    <div className={styles.chip}>
      <div className={styles.chipEmoji}>{team?.emoji}</div>
      <div className={styles.chipName}>{name}</div>
      <div className={styles.chipScore}>{score}</div>
      {batted && <div className={styles.chipLabel}>batted</div>}
    </div>
  )
}
