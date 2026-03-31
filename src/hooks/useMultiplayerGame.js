import { useState, useCallback, useRef } from 'react'
import { PHASE, MSG, BALLS_PER_INNINGS } from '../utils/constants'
import { createPeer, connectToPeer, destroyPeer, generateRoomCode } from '../services/peerService'

const fresh = () => ({
  phase: PHASE.HOME,
  roomCode: null,
  isHost: false,
  me: null,
  opponent: null,
  tossWinner: null,
  batsmanRole: null,
  innings: 1,
  myScore: 0,
  opScore: 0,
  balls: [],
  myChoice: null,
  opChoice: null,
  lastBall: null,
  inningsOver: false,
  winner: null,
  error: null,
})

// Pure: resolve a ball given both choices. Returns state patch.
function resolve(prev, myNum, opNum) {
  const out = myNum === opNum
  const isMeBatting = prev.batsmanRole === 'me'
  const run = out ? 0 : (isMeBatting ? myNum : opNum)
  const newBalls = [...prev.balls, { my: myNum, op: opNum, out }]
  const myScore = prev.myScore + (isMeBatting ? run : 0)
  const opScore = prev.opScore + (!isMeBatting ? run : 0)

  const ballsDone = newBalls.length >= BALLS_PER_INNINGS
  const chased = prev.innings === 2 && (isMeBatting ? myScore : opScore) > (isMeBatting ? prev.opScore : prev.myScore)
  const inningsOver = out || ballsDone || chased

  return {
    myScore, opScore, balls: newBalls,
    myChoice: null, opChoice: null,
    lastBall: { my: myNum, op: opNum, out, run },
    inningsOver,
  }
}

export function useMultiplayerGame() {
  const [state, setState] = useState(fresh)
  const connRef = useRef(null)
  // host buffers: own pick waiting for opponent, or vice versa
  const hostPickRef = useRef(null)

  const patch = useCallback(p => setState(s => ({ ...s, ...p })), [])

  const send = useCallback((type, payload = {}) => {
    connRef.current?.open && connRef.current.send(JSON.stringify({ type, payload }))
  }, [])

  // ── Message handler ───────────────────────────────────────────────────────────
  const onMsg = useCallback((raw) => {
    const { type, payload } = JSON.parse(raw)

    setState(prev => {
      switch (type) {

        case MSG.PLAYER_INFO:
          // Both host and guest receive each other's info
          return { ...prev, opponent: payload, phase: PHASE.TOSS }

        case MSG.TOSS_RESULT: {
          // sent by host to guest
          const batsmanRole = payload.hostBats ? 'opponent' : 'me'
          return { ...prev, batsmanRole, phase: PHASE.BATTING_ANNOUNCE }
        }

        case MSG.CHOICE: {
          // Host receives guest's pick
          // If host already picked, resolve now
          if (hostPickRef.current !== null) {
            const myNum = hostPickRef.current
            const opNum = payload.number
            hostPickRef.current = null
            const patch = resolve(prev, myNum, opNum)
            // Notify guest
            setTimeout(() => send(MSG.BALL_RESULT, { myNum: opNum, opNum: myNum }), 0)
            return { ...prev, ...patch }
          }
          // Host hasn't picked yet — store guest's choice
          return { ...prev, opChoice: payload.number }
        }

        case MSG.BALL_RESULT: {
          // Guest receives resolved result from host
          const patch = resolve(prev, payload.myNum, payload.opNum)
          return { ...prev, ...patch }
        }

        case MSG.NEXT_INNINGS:
          return {
            ...prev,
            innings: 2, balls: [], myChoice: null, opChoice: null,
            lastBall: null, inningsOver: false,
            batsmanRole: prev.batsmanRole === 'me' ? 'opponent' : 'me',
            phase: PHASE.PLAYING,
          }

        case MSG.GAME_OVER: {
          // guest receives — payload has winner from host's perspective, flip
          const winnerFlipped = payload.winner === 'me' ? 'opponent'
            : payload.winner === 'opponent' ? 'me' : 'tie'
          return { ...prev, winner: winnerFlipped, phase: PHASE.RESULT }
        }

        case MSG.REMATCH:
          return fresh()

        default: return prev
      }
    })
  }, [send])

  // ── Create room (HOST) ────────────────────────────────────────────────────────
  const createRoom = useCallback(async (me) => {
    const code = generateRoomCode()
    patch({ phase: PHASE.WAITING, roomCode: code, isHost: true, me, error: null })
    try {
      const peer = await createPeer(code)
      peer.on('connection', conn => {
        connRef.current = conn
        conn.on('data', d => onMsg(d))
        conn.on('open', () => {
          // send host info to guest
          conn.send(JSON.stringify({ type: MSG.PLAYER_INFO, payload: me }))
        })
      })
    } catch {
      patch({ phase: PHASE.HOME, error: 'Failed to create room. Try again.' })
    }
  }, [patch, onMsg])

  // ── Join room (GUEST) ─────────────────────────────────────────────────────────
  const joinRoom = useCallback(async (me, code) => {
    const roomCode = code.trim().toUpperCase()
    patch({ phase: PHASE.WAITING, roomCode, isHost: false, me, error: null })
    try {
      await createPeer(Math.random().toString(36).substring(2, 10))
      const conn = await connectToPeer(roomCode)
      connRef.current = conn
      conn.on('data', d => onMsg(d))
      // send guest info to host
      conn.send(JSON.stringify({ type: MSG.PLAYER_INFO, payload: me }))
    } catch (e) {
      patch({ phase: PHASE.HOME, error: 'Could not connect. Check the room code.' })
      destroyPeer()
    }
  }, [patch, onMsg])

  // ── Toss (HOST only) ──────────────────────────────────────────────────────────
  const doToss = useCallback(() => {
    const hostBats = Math.random() < 0.5
    send(MSG.TOSS_RESULT, { hostBats })
    patch({
      batsmanRole: hostBats ? 'me' : 'opponent',
      phase: PHASE.BATTING_ANNOUNCE,
    })
  }, [send, patch])

  // ── Start playing ─────────────────────────────────────────────────────────────
  const startPlaying = useCallback(() => {
    patch({ phase: PHASE.PLAYING, lastBall: null, inningsOver: false })
  }, [patch])

  // ── Pick number ───────────────────────────────────────────────────────────────
  const pickNumber = useCallback((number) => {
    setState(prev => {
      if (prev.myChoice !== null || prev.lastBall) return prev

      send(MSG.CHOICE, { number })

      if (prev.isHost) {
        if (prev.opChoice !== null) {
          // guest already chose, resolve now
          const opNum = prev.opChoice
          const patch = resolve(prev, number, opNum)
          setTimeout(() => send(MSG.BALL_RESULT, { myNum: opNum, opNum: number }), 0)
          return { ...prev, ...patch }
        }
        // guest hasn't chosen yet, store pick
        hostPickRef.current = number
        return { ...prev, myChoice: number }
      } else {
        // Guest: just store pick and wait for BALL_RESULT
        return { ...prev, myChoice: number }
      }
    })
  }, [send])

  // ── After ball animation done ─────────────────────────────────────────────────
  const afterBall = useCallback(() => {
    setState(prev => {
      if (!prev.inningsOver) return { ...prev, lastBall: null }

      if (prev.innings === 1) {
        if (prev.isHost) setTimeout(() => send(MSG.NEXT_INNINGS), 100)
        return { ...prev, lastBall: null, phase: PHASE.INNINGS_BREAK }
      } else {
        const { myScore, opScore } = prev
        const winner = myScore > opScore ? 'me' : opScore > myScore ? 'opponent' : 'tie'
        if (prev.isHost) {
          setTimeout(() => send(MSG.GAME_OVER, {
            winner: winner === 'me' ? 'opponent' : winner === 'opponent' ? 'me' : 'tie',
          }), 100)
        }
        return { ...prev, lastBall: null, winner, phase: PHASE.RESULT }
      }
    })
  }, [send])

  // ── Start 2nd innings ─────────────────────────────────────────────────────────
  const startSecondInnings = useCallback(() => {
    setState(prev => ({
      ...prev,
      innings: 2, balls: [], myChoice: null, opChoice: null,
      lastBall: null, inningsOver: false,
      batsmanRole: prev.batsmanRole === 'me' ? 'opponent' : 'me',
      phase: PHASE.PLAYING,
    }))
  }, [])

  const rematch = useCallback(() => {
    send(MSG.REMATCH)
    setState(fresh())
  }, [send])

  const goHome = useCallback(() => {
    destroyPeer()
    connRef.current = null
    hostPickRef.current = null
    setState(fresh())
  }, [])

  return { state, createRoom, joinRoom, doToss, startPlaying, pickNumber, afterBall, startSecondInnings, rematch, goHome }
}
