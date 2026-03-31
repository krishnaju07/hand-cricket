import { useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { BALL_PHASE } from '../../utils/constants'
import ScoreBoard  from '../ScoreBoard'
import GameStatus  from '../GameStatus'
import BallReveal  from '../BallReveal'
import NumberPad   from '../NumberPad'
import styles from './GameScreen.module.css'

export default function GameScreen({ state, sounds, onPlay }) {
  const {
    batting,
    innings,
    target,
    playerScore,
    computerScore,
    currentBall,
    difficulty,
  } = state

  const isIdle = currentBall.ballPhase === BALL_PHASE.IDLE

  // Play sounds on ball result
  useEffect(() => {
    if (currentBall.ballPhase === BALL_PHASE.REVEALING) {
      if (currentBall.isOut) {
        sounds.playOut()
      } else {
        const runs = batting === 'player' ? currentBall.playerNum : currentBall.computerNum
        sounds.playRuns(runs)
      }
    }
  }, [currentBall.ballPhase, currentBall.isOut])

  const handlePlay = useCallback((num) => {
    if (!isIdle) return
    sounds.playClick()
    onPlay(num)
  }, [isIdle, sounds, onPlay])

  return (
    <div className={styles.screen}>
      {/* Flash overlay on OUT */}
      {currentBall.isOut && currentBall.ballPhase === BALL_PHASE.REVEALING && (
        <motion.div
          className={styles.outFlash}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        />
      )}

      <div className={styles.inner}>
        {/* Scoreboard */}
        <ScoreBoard
          playerScore={playerScore}
          computerScore={computerScore}
          innings={innings}
          target={target}
          batting={batting}
        />

        {/* Status bar */}
        <GameStatus
          batting={batting}
          innings={innings}
          target={target}
          currentBall={currentBall}
          difficulty={difficulty}
        />

        {/* Ball reveal area */}
        <BallReveal
          currentBall={currentBall}
          batting={batting}
        />

        {/* Number pad */}
        <NumberPad
          onPlay={handlePlay}
          currentBall={currentBall}
          batting={batting}
          disabled={!isIdle}
        />

        {/* Current ball counter */}
        <div className={styles.ballCounter}>
          {Array.from({ length: 8 }).map((_, i) => {
            const totalBalls = batting === 'player' ? playerScore.balls : computerScore.balls
            const isCurrent = i === totalBalls % 8
            const isFilled = i < totalBalls % 8
            return (
              <div
                key={i}
                className={`${styles.dot} ${isFilled ? styles.dotFilled : ''} ${isCurrent && !isIdle ? styles.dotActive : ''}`}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
