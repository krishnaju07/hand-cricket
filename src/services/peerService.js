import { Peer } from 'peerjs'

let peer = null

export function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function createPeer(id) {
  return new Promise((resolve, reject) => {
    peer = new Peer(id, { debug: 0 })
    peer.on('open', () => resolve(peer))
    peer.on('error', reject)
  })
}

export function connectToPeer(hostId) {
  return new Promise((resolve, reject) => {
    const conn = peer.connect(hostId, { reliable: true })
    conn.on('open', () => resolve(conn))
    conn.on('error', reject)
    setTimeout(() => reject(new Error('Connection timed out')), 10000)
  })
}

export function destroyPeer() {
  if (peer) { peer.destroy(); peer = null }
}

export function getPeer() { return peer }
