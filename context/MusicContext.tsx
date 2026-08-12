'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { Track, PlayerState } from '@/types'

interface MusicContextType {
  playerState: PlayerState
  queue: Track[]
  searchResults: Track[]
  setSearchResults: (results: Track[]) => void
  playTrack: (track: Track) => void
  pauseTrack: () => void
  resumeTrack: () => void
  nextTrack: () => void
  prevTrack: () => void
  setIsAuthenticated: (auth: boolean) => void
  setIsReady: (ready: boolean) => void
  setCurrentTrack: (track: Track | null) => void
  setIsPlaying: (playing: boolean) => void
}

const defaultPlayerState: PlayerState = {
  isPlaying: false,
  currentTrack: null,
  progress: 0,
  isAuthenticated: false,
  isReady: false,
}

const defaultQueue: Track[] = [
  { id: '1', name: 'Husn', artist: 'Anuv Jain', album: 'Single', albumArt: '', duration: 217, spotifyUri: 'spotify:track:2HqjG6SLLt9Fz6w3H2y4Qz', category: 'hindi' },
  { id: '2', name: 'Asaar', artist: 'Bipul Chettri', album: 'Maft', albumArt: '', duration: 245, spotifyUri: 'spotify:track:3kG1k6v2QPg7YZ4YzT5Lz3', category: 'nepali' },
  { id: '3', name: 'Choo Lo', artist: 'The Local Train', album: 'Sahiba', albumArt: '', duration: 262, spotifyUri: 'spotify:track:4aI6eNp3M1YRuMyW8MWupV', category: 'hindi' },
  { id: '4', name: 'Yellow', artist: 'Coldplay', album: 'Parachutes', albumArt: '', duration: 269, spotifyUri: 'spotify:track:3AJwUDP919kvQAKQnoLyJS', category: 'english' },
  { id: '5', name: 'cold/mess', artist: 'Prateek Kuhad', album: 'cold/mess', albumArt: '', duration: 238, spotifyUri: 'spotify:track:1rqqCS0XdR5ydMMiCzi1Y5', category: 'hindi' },
  { id: '6', name: 'Syndicate', artist: 'Bipul Chettri', album: 'Maft', albumArt: '', duration: 198, spotifyUri: 'spotify:track:2QkJDBj4U6PBLU7Tz0gU4H', category: 'nepali' },
]

const MusicContext = createContext<MusicContextType | null>(null)

export function MusicProvider({ children }: { children: ReactNode }) {
  const [playerState, setPlayerState] = useState<PlayerState>(defaultPlayerState)
  const [queue] = useState<Track[]>(defaultQueue)
  const [searchResults, setSearchResults] = useState<Track[]>([])

  const playTrack = useCallback((track: Track) => setPlayerState(p => ({ ...p, currentTrack: track, isPlaying: true })), [])
  const pauseTrack = useCallback(() => setPlayerState(p => ({ ...p, isPlaying: false })), [])
  const resumeTrack = useCallback(() => setPlayerState(p => ({ ...p, isPlaying: true })), [])
  const nextTrack = useCallback(() => {
    setPlayerState(p => {
      if (!p.currentTrack) return p
      const idx = queue.findIndex(t => t.id === p.currentTrack?.id)
      const next = queue[(idx + 1) % queue.length]
      return { ...p, currentTrack: next, isPlaying: true }
    })
  }, [queue])
  const prevTrack = useCallback(() => {
    setPlayerState(p => {
      if (!p.currentTrack) return p
      const idx = queue.findIndex(t => t.id === p.currentTrack?.id)
      const prev = queue[idx === 0 ? queue.length - 1 : idx - 1]
      return { ...p, currentTrack: prev, isPlaying: true }
    })
  }, [queue])
  const setIsAuthenticated = useCallback((auth: boolean) => setPlayerState(p => ({ ...p, isAuthenticated: auth })), [])
  const setIsReady = useCallback((ready: boolean) => setPlayerState(p => ({ ...p, isReady: ready })), [])
  const setCurrentTrack = useCallback((track: Track | null) => setPlayerState(p => ({ ...p, currentTrack: track })), [])
  const setIsPlaying = useCallback((playing: boolean) => setPlayerState(p => ({ ...p, isPlaying: playing })), [])

  return (
    <MusicContext.Provider value={{
      playerState, queue, searchResults, setSearchResults,
      playTrack, pauseTrack, resumeTrack, nextTrack, prevTrack,
      setIsAuthenticated, setIsReady, setCurrentTrack, setIsPlaying
    }}>
      {children}
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const context = useContext(MusicContext)
  if (!context) throw new Error('useMusic must be used within MusicProvider')
  return context
}
