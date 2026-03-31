import { useState } from 'react'
import { motion } from 'framer-motion'
import { TEAMS } from '../../utils/teams'
import styles from './HomeScreen.module.css'

export default function HomeScreen({ onCreateRoom, onJoinRoom, error }) {
  const [name, setName] = useState('')
  const [teamId, setTeamId] = useState(TEAMS[0].id)
  const [joinCode, setJoinCode] = useState('')
  const [tab, setTab] = useState('create') // 'create' | 'join'

  const valid = name.trim().length >= 2
  const me = { name: name.trim(), teamId }

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div className={styles.logo}>🏏</div>
        <h1 className={styles.title}>HAND CRICKET</h1>
        <p className={styles.sub}>Play with friends online</p>
      </div>

      <div className={styles.card}>
        <label className={styles.label}>Your Name</label>
        <input
          className={styles.input}
          placeholder="Enter your name"
          value={name}
          maxLength={16}
          onChange={e => setName(e.target.value)}
        />

        <label className={styles.label}>Pick Your Team</label>
        <div className={styles.teams}>
          {TEAMS.map(t => (
            <button
              key={t.id}
              className={`${styles.teamBtn} ${teamId === t.id ? styles.teamSelected : ''}`}
              style={teamId === t.id ? { borderColor: t.color, background: t.color + '22' } : {}}
              onClick={() => setTeamId(t.id)}
            >
              <span className={styles.teamEmoji}>{t.emoji}</span>
              <span className={styles.teamName}>{t.name}</span>
            </button>
          ))}
        </div>

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'create' ? styles.tabActive : ''}`} onClick={() => setTab('create')}>
            Create Room
          </button>
          <button className={`${styles.tab} ${tab === 'join' ? styles.tabActive : ''}`} onClick={() => setTab('join')}>
            Join Room
          </button>
        </div>

        {tab === 'create' && (
          <motion.div key="create" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <button
              className={styles.mainBtn}
              disabled={!valid}
              onClick={() => onCreateRoom(me)}
            >
              Create New Room
            </button>
          </motion.div>
        )}

        {tab === 'join' && (
          <motion.div key="join" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={styles.joinBox}>
            <input
              className={styles.codeInput}
              placeholder="Enter Room Code"
              value={joinCode}
              maxLength={6}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
            />
            <button
              className={styles.mainBtn}
              disabled={!valid || joinCode.length < 4}
              onClick={() => onJoinRoom(me, joinCode)}
            >
              Join Game
            </button>
          </motion.div>
        )}

        {error && <p className={styles.error}>{error}</p>}
      </div>
    </div>
  )
}
