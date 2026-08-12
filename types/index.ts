export interface Track {
  id: string
  name: string
  artist: string
  album: string
  albumArt: string
  duration: number
  spotifyUri: string
  category?: string
}

export interface PlayerState {
  isPlaying: boolean
  currentTrack: Track | null
  progress: number
  isAuthenticated: boolean
  isReady: boolean
}

export interface RoomState {
  dayNight: 'day' | 'night'
  introComplete: boolean
  playerExpanded: boolean
  searchOpen: boolean
  libraryOpen: boolean
}
