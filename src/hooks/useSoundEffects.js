import { useRef, useCallback } from 'react'

// ── Web Audio API Sound Effects ───────────────────────────────────────────────
export function useSoundEffects(enabled = true) {
  const ctxRef = useRef(null)

  function getCtx() {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    return ctxRef.current
  }

  // Generic tone builder
  function playTone({ frequency = 440, duration = 0.1, type = 'sine', gain = 0.3, delay = 0 } = {}) {
    if (!enabled) return
    try {
      const ctx = getCtx()
      const osc = ctx.createOscillator()
      const gainNode = ctx.createGain()
      osc.connect(gainNode)
      gainNode.connect(ctx.destination)
      osc.type = type
      osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay)
      gainNode.gain.setValueAtTime(gain, ctx.currentTime + delay)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration)
      osc.start(ctx.currentTime + delay)
      osc.stop(ctx.currentTime + delay + duration)
    } catch (_) {/* ignore AudioContext errors */}
  }

  const playClick = useCallback(() => {
    playTone({ frequency: 600, duration: 0.05, type: 'square', gain: 0.15 })
  }, [enabled])

  const playRuns = useCallback((runs) => {
    // Rising notes for higher runs
    const freq = 300 + runs * 60
    playTone({ frequency: freq, duration: 0.12, type: 'sine', gain: 0.25 })
    playTone({ frequency: freq * 1.25, duration: 0.1, type: 'sine', gain: 0.2, delay: 0.1 })
  }, [enabled])

  const playOut = useCallback(() => {
    // Descending 3-note phrase
    playTone({ frequency: 500, duration: 0.15, type: 'sawtooth', gain: 0.25 })
    playTone({ frequency: 380, duration: 0.15, type: 'sawtooth', gain: 0.25, delay: 0.15 })
    playTone({ frequency: 260, duration: 0.25, type: 'sawtooth', gain: 0.25, delay: 0.3 })
  }, [enabled])

  const playCoinFlip = useCallback(() => {
    for (let i = 0; i < 8; i++) {
      playTone({
        frequency: 800 + Math.random() * 400,
        duration: 0.05,
        type: 'triangle',
        gain: 0.1,
        delay: i * 0.07,
      })
    }
  }, [enabled])

  const playWin = useCallback(() => {
    const notes = [523, 659, 784, 1047]
    notes.forEach((f, i) => {
      playTone({ frequency: f, duration: 0.2, type: 'sine', gain: 0.3, delay: i * 0.15 })
    })
  }, [enabled])

  const playLoss = useCallback(() => {
    const notes = [523, 440, 349, 262]
    notes.forEach((f, i) => {
      playTone({ frequency: f, duration: 0.25, type: 'sine', gain: 0.25, delay: i * 0.15 })
    })
  }, [enabled])

  return { playClick, playRuns, playOut, playCoinFlip, playWin, playLoss }
}
