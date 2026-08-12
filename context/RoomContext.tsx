'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { RoomState } from '@/types'

interface RoomContextType {
  roomState: RoomState
  setIntroComplete: (complete: boolean) => void
  toggleDayNight: () => void
  setPlayerExpanded: (expanded: boolean) => void
  setSearchOpen: (open: boolean) => void
  setLibraryOpen: (open: boolean) => void
}

const defaultState: RoomState = {
  dayNight: 'night',
  introComplete: false,
  playerExpanded: false,
  searchOpen: false,
  libraryOpen: false,
}

const RoomContext = createContext<RoomContextType | null>(null)

export function RoomProvider({ children }: { children: ReactNode }) {
  const [roomState, setRoomState] = useState<RoomState>(defaultState)

  const setIntroComplete = (complete: boolean) => setRoomState(p => ({ ...p, introComplete: complete }))
  const toggleDayNight = () => setRoomState(p => ({ ...p, dayNight: p.dayNight === 'day' ? 'night' : 'day' }))
  const setPlayerExpanded = (expanded: boolean) => setRoomState(p => ({ ...p, playerExpanded: expanded }))
  const setSearchOpen = (open: boolean) => setRoomState(p => ({ ...p, searchOpen: open }))
  const setLibraryOpen = (open: boolean) => setRoomState(p => ({ ...p, libraryOpen: open }))

  return (
    <RoomContext.Provider value={{ roomState, setIntroComplete, toggleDayNight, setPlayerExpanded, setSearchOpen, setLibraryOpen }}>
      {children}
    </RoomContext.Provider>
  )
}

export function useRoom() {
  const context = useContext(RoomContext)
  if (!context) throw new Error('useRoom must be used within RoomProvider')
  return context
}
