import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getTeam } from '../../utils/teams'
import { NUMBERS, BALLS_PER_INNINGS } from '../../utils/constants'
import styles from './PlayScreen.module.css'

const TIMER_SECS = 5

export default function PlayScreen({ state, onPick, afterBall }) {
  const { me, opponent, batsmanRole, myScore, opScore, balls, myChoice, opChoice, lastBall, innings } = state
  const myTeam = getTeam(me?.teamId)
  const opTeam = getTeam(opponent?.teamId)
  const isBatting = batsmanRole === 'me'
  const [timer, setTimer] = useState(TIMER_SECS)
  const [showResult, setShowResult] = useState(false)

  // After last ball arrives, show result briefly then proceed
  useEffect(() => {
    if (lastBall) {
      setShowResult(true)
      setTimer(TIMER_SECS)
      const t = setTimeout(() => {
        setShowResult(false)
        afterBall()
      }, 1800)
      return () => clearTimeout(t)
    }
  }, [lastBall, afterBall])

  // Countdown timer (reset when choice is cleared)
  useEffect(() => {
    if (myChoice !== null) return  // picked, no countdown
    if (lastBall) return
    setTimer(TIMER_SECS)
    const iv = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          clearInterval(iv)
          // Auto pick random
          onPick(Math.ceil(Math.random() * 6))
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [lastBall, myChoice])

  const ballCount = balls.length
  const statusText = myChoice !== null && !lastBall
    ? `Waiting for ${opponent?.name}...`
    : lastBall
    ? lastBall.out ? '💥 OUT!' : `+${lastBall.run}`
    : 'Pick a number before the timer runs out'

  return (
    <div className={styles.root}>
      {/* Scoreboard */}
      <div className={styles.scoreboard}>
        <PlayerBar
          name={me?.name}
          team={myTeam}
          score={myScore}
          role={isBatting ? 'bat' : 'bowl'}
          active
        />
        <PlayerBar
          name={opponent?.name}
          team={opTeam}
          score={opScore}
          role={isBatting ? 'bowl' : 'bat'}
        />
      </div>

      {/* Ball tracker */}
      <div className={styles.ballRow}>
        {Array.from({ length: BALLS_PER_INNINGS }).map((_, i) => {
          const b = balls[i]
          return (
            <div
              key={i}
              className={`${styles.ballDot} ${b ? (b.out ? styles.ballOut : styles.ballScored) : i === ballCount ? styles.ballCurrent : ''}`}
            >
              {b && !b.out ? b.my : b?.out ? 'W' : ''}
            </div>
          )
        })}
      </div>

      {/* Stadium hands */}
      <div className={styles.field}>
        <div className={styles.stadium}>
          {/* Banner */}
          <div className={styles.banner}>
            <span style={{ color: myTeam?.color }}>GO {me?.name?.toUpperCase()}!</span>
          </div>
          <div className={styles.hands}>
            <HandDisplay number={lastBall?.my} picked={myChoice !== null} color={myTeam?.color} side="left" />
            <HandDisplay number={lastBall?.op} picked={opChoice !== null} color={opTeam?.color} side="right" />
          </div>
        </div>
      </div>

      {/* Timer circle */}
      {!lastBall && myChoice === null && (
        <div className={styles.timerWrap}>
          <svg className={styles.timerSvg} viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
            <motion.circle
              cx="24" cy="24" r="20"
              fill="none"
              stroke={timer <= 2 ? '#ff4444' : '#4fc3f7'}
              strokeWidth="4"
              strokeDasharray={`${(timer / TIMER_SECS) * 125.6} 125.6`}
              strokeLinecap="round"
              transform="rotate(-90 24 24)"
            />
          </svg>
          <span className={styles.timerNum}>{timer}</span>
        </div>
      )}

      {/* Status */}
      <AnimatePresence mode="wait">
        <motion.div
          key={statusText}
          className={`${styles.status} ${lastBall?.out ? styles.statusOut : lastBall && !lastBall.out ? styles.statusRun : ''}`}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        >
          {statusText}
        </motion.div>
      </AnimatePresence>

      {/* Number Pad */}
      <div className={styles.pad}>
        {NUMBERS.map(n => (
          <motion.button
            key={n}
            className={`${styles.numBtn} ${myChoice === n ? styles.numPicked : ''}`}
            onClick={() => !myChoice && !lastBall && onPick(n)}
            whileTap={{ scale: 0.9 }}
            disabled={!!myChoice || !!lastBall}
          >
            {n}
          </motion.button>
        ))}
      </div>

      <div className={styles.innings}>Innings {innings}/2</div>
    </div>
  )
}

function HandDisplay({ number, picked, color, side }) {
  const hands = ['✊', '☝️', '✌️', '🤟', '🖐️', '🤙']
  const hand = number ? hands[number - 1] : picked ? '✊' : '✊'

  return (
    <motion.div
      className={`${styles.hand} ${side === 'left' ? styles.handLeft : styles.handRight}`}
      animate={picked ? { y: [0, -8, 0] } : {}}
      transition={{ duration: 0.4 }}
    >
      {number !== undefined && (
        <motion.div
          className={styles.handNum}
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          style={{ background: color }}
        >
          {number}
        </motion.div>
      )}
      <div className={styles.handEmoji}>{hand}</div>
    </motion.div>
  )
}

function PlayerBar({ name, team, score, role, active }) {
  return (
    <div className={`${styles.playerBar} ${active ? styles.playerBarActive : ''}`}>
      <div className={styles.playerBarInner} style={active ? { background: team?.color + '33', borderColor: team?.color } : {}}>
        <div className={styles.playerBarEmoji}>{team?.emoji}</div>
        <div className={styles.playerBarInfo}>
          <div className={styles.playerBarName}>{name}</div>
          <div className={styles.playerBarScore}>{score} runs</div>
        </div>
        <div className={styles.playerBarRole} style={{ color: role === 'bat' ? '#ffd200' : '#88aaff' }}>
          {role === 'bat' ? '🏏' : '⚾'}
        </div>
      </div>
    </div>
  )
}
