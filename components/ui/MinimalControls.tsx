'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRoom } from '@/context/RoomContext'
import { useMusic } from '@/context/MusicContext'

export default function MinimalControls() {
  const { roomState, toggleDayNight, setSearchOpen, setLibraryOpen, setPlayerExpanded } = useRoom()

  return (
    <AnimatePresence>
      {roomState.introComplete && (
        <>
          {/* Top-left branding */}
          <motion.div
            className="fixed top-4 left-4 md:top-6 md:left-6 z-40"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 0.8, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <span className="font-mono text-sm md:text-base text-[#F5EFE6] tracking-wider">
              brew.exe
            </span>
          </motion.div>

          {/* Bottom-left controls */}
          <motion.div
            className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-40 flex items-center gap-3 md:gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <ControlButton
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                  <line x1="6" y1="2" x2="6" y2="4" />
                  <line x1="10" y1="2" x2="10" y2="4" />
                  <line x1="14" y1="2" x2="14" y2="4" />
                </svg>
              }
              onClick={() => {
                if (typeof window !== 'undefined' && (window as any).showRoomMessage) {
                  (window as any).showRoomMessage('☕ Fresh brew. Take your time.')
                }
              }}
            />

            <ControlButton
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              }
              onClick={() => setPlayerExpanded(true)}
              active={roomState.playerExpanded}
            />

            <ControlButton
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              }
              onClick={() => setSearchOpen(true)}
              active={roomState.searchOpen}
            />
          </motion.div>

          {/* Bottom-right controls */}
          <motion.div
            className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 flex items-center gap-2 md:gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <button
              onClick={toggleDayNight}
              className="p-2 rounded-full hover:bg-white/10 transition-colors duration-200 text-lg"
              aria-label="Toggle day/night"
            >
              {roomState.dayNight === 'day' ? '☀️' : '🌙'}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function ControlButton({ icon, onClick, active = false }: {
  icon: React.ReactNode
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-full transition-all duration-200 ${
        active
          ? 'bg-[#D4A574]/20 text-[#D4A574]'
          : 'hover:bg-white/10 text-[#9C8B7A] hover:text-[#F5EFE6]'
      }`}
      aria-label="Control"
    >
      {icon}
    </button>
  )
}
