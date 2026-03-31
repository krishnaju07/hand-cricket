import { motion } from 'framer-motion'
import { getTeam } from '../../utils/teams'
import styles from './WaitingScreen.module.css'

export default function WaitingScreen({ state, onCancel }) {
  const { roomCode, me, opponent, isHost } = state
  const myTeam = getTeam(me?.teamId)

  return (
    <div className={styles.root}>
      <div className={styles.top}>
        <div className={styles.logo}>🏏</div>
        <h2 className={styles.title}>
          {opponent ? 'Opponent Connected!' : isHost ? 'Waiting for Friend...' : 'Connecting...'}
        </h2>
      </div>

      {isHost && !opponent && (
        <div className={styles.codeBox}>
          <p className={styles.codeLabel}>Share this code with your friend</p>
          <div className={styles.code}>{roomCode}</div>
          <button className={styles.copyBtn} onClick={() => navigator.clipboard.writeText(roomCode)}>
            📋 Copy Code
          </button>
        </div>
      )}

      {!opponent && (
        <div className={styles.waiting}>
          <motion.div
            className={styles.dot}
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
          />
          <motion.div
            className={styles.dot}
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}
          />
          <motion.div
            className={styles.dot}
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
          />
        </div>
      )}

      {opponent && (
        <motion.div className={styles.players} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <PlayerCard name={me?.name} team={myTeam} label="You" />
          <div className={styles.vs}>VS</div>
          <PlayerCard name={opponent.name} team={getTeam(opponent.teamId)} label="Opponent" />
        </motion.div>
      )}

      <button className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
    </div>
  )
}

function PlayerCard({ name, team, label }) {
  return (
    <div className={styles.playerCard}>
      <div className={styles.playerEmoji} style={{ background: team?.color + '33' }}>{team?.emoji}</div>
      <div className={styles.playerName}>{name}</div>
      <div className={styles.playerTeam} style={{ color: team?.color }}>{team?.name}</div>
      <div className={styles.playerLabel}>{label}</div>
    </div>
  )
}
