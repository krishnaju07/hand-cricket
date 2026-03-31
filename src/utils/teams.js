export const TEAMS = [
  { id: 'chennai',  name: 'Chennai',  color: '#FFD700', bg: '#1a3a5c', emoji: '🦁' },
  { id: 'mumbai',   name: 'Mumbai',   color: '#004BA0', bg: '#004BA0', emoji: '🐾' },
  { id: 'delhi',    name: 'Delhi',    color: '#DC143C', bg: '#1a0a2e', emoji: '🦅' },
  { id: 'kolkata',  name: 'Kolkata',  color: '#7B2C8D', bg: '#1a0a2e', emoji: '🦸' },
  { id: 'gujarat',  name: 'Gujarat',  color: '#1B4D8E', bg: '#0d1b2e', emoji: '🦁' },
  { id: 'bangalore', name: 'Bangalore', color: '#EC1C24', bg: '#1a0505', emoji: '👑' },
  { id: 'rajasthan', name: 'Rajasthan', color: '#FF1744', bg: '#1a0a0a', emoji: '⚡' },
  { id: 'punjab',   name: 'Punjab',   color: '#ED1B24', bg: '#1a0505', emoji: '🦁' },
]

export function getTeam(id) {
  return TEAMS.find(t => t.id === id) || TEAMS[0]
}
