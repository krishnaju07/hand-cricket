import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { getTeam } from '../../utils/teams'
import { PHASE } from '../../utils/constants'
import styles from './TossScreen.module.css'

export default function TossScreen({ state, onDoToss, onStartPlaying }) {
  const { me, opponent, batsmanRole, isHost, phase } = state
  const myTeam = getTeam(me?.teamId)
  const opTeam = getTeam(opponent?.teamId)
  const isBatting = batsmanRole === 'me'

  useEffect(() => {
    if (phase === PHASE.BATTING_ANNOUNCE) {
      const t = setTimeout(() => onStartPlaying(), 2500)
      return () => clearTimeout(t)
    }
  }, [phase, onStartPlaying])

  if (phase === PHASE.BATTING_ANNOUNCE) {
    return (
      <div className={styles.root}>
        <motion.div
          className={styles.announce}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <div className={styles.announceBat}>🏏</div>
          <h2 className={styles.announceTitle}>
            {isBatting ? 'You bat first!' : `${opponent?.name} bats first!`}
          </h2>
          <p className={styles.announceSub}>
            {isBatting ? 'Score as many as you can' : 'Stop them from scoring!'}
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={styles.root}>
      <div className={styles.players}>
        <PlayerBadge name={me?.name} team={myTeam} />
        <div className={styles.vs}>VS</div>
        <PlayerBadge name={opponent?.name} team={opTeam} />
      </div>

      <div className={styles.center}>
        <motion.div
          className={styles.coin}
          animate={{ rotateY: [0, 360] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
        >
          🪙
        </motion.div>
        <h2 className={styles.title}>Coin Toss</h2>
        {isHost ? (
          <button className={styles.flipBtn} onClick={onDoToss}>Flip the Coin!</button>
        ) : (
          <p className={styles.waiting}>Waiting for host to flip...</p>
        )}
      </div>
    </div>
  )
}

function PlayerBadge({ name, team }) {
  return (
    <div className={styles.badge}>
      <div className={styles.badgeEmoji} style={{ background: team?.color + '33', borderColor: team?.color }}>
        {team?.emoji}
      </div>
      <div className={styles.badgeName}>{name}</div>
      <div className={styles.badgeTeam} style={{ color: team?.color }}>{team?.name}</div>
    </div>
  )
}
