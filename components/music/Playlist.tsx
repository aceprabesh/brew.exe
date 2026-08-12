'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useRoom } from '@/context/RoomContext'
import { useMusic } from '@/context/MusicContext'
import { playTrack } from '@/lib/spotify/client'

const CATEGORIES = ['All', 'Nepali', 'Hindi', 'English']

export default function Playlist() {
  const { roomState, setLibraryOpen } = useRoom()
  const { queue, playTrack: ctxPlayTrack } = useMusic()
  const [activeCategory, setActiveCategory] = useState('All')

  const filteredSongs = activeCategory === 'All'
    ? queue
    : queue.filter(s => s.category === activeCategory)

  const handlePlay = (track: any) => {
    playTrack(track.spotifyUri)
    ctxPlayTrack(track)
    setLibraryOpen(false)
  }

  return (
    <AnimatePresence>
      {roomState.libraryOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60"
            onClick={() => setLibraryOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Panel */}
          <motion.div
            className="relative w-full max-w-md glass rounded-2xl overflow-hidden"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <span className="text-sm text-[#F5EFE6] font-medium">Your Music</span>
              <button onClick={() => setLibraryOpen(false)} className="p-1 hover:bg-white/5 rounded transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9C8B7A" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 px-4 py-3 border-b border-white/5 overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-[#D4A574] text-[#1A1612]'
                      : 'bg-white/5 text-[#9C8B7A] hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Songs */}
            <div className="max-h-80 overflow-y-auto py-2">
              {filteredSongs.map((song, index) => (
                <motion.button
                  key={song.id}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handlePlay(song)}
                >
                  <div className="w-10 h-10 rounded bg-[#3D3225] flex-shrink-0 overflow-hidden">
                    {song.albumArt ? (
                      <Image src={song.albumArt} alt="" width={40} height={40} className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9C8B7A" strokeWidth="2">
                          <path d="M9 18V5l12-2v13" />
                          <circle cx="6" cy="18" r="3" />
                          <circle cx="18" cy="16" r="3" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#F5EFE6] truncate">{song.name}</p>
                    <p className="text-xs text-[#6C5B4A] truncate">{song.artist}</p>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4A574" strokeWidth="2">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
