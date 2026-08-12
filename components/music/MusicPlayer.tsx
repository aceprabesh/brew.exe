'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useMusic } from '@/context/MusicContext'
import { useRoom } from '@/context/RoomContext'
import { playTrack, pausePlayback, resumePlayback, skipNext, skipPrevious } from '@/lib/spotify/client'

export default function MusicPlayer() {
  const { playerState, queue, pauseTrack, resumeTrack, nextTrack, prevTrack } = useMusic()
  const { roomState, setPlayerExpanded } = useRoom()

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handlePlayPause = () => {
    if (!playerState.isAuthenticated) return
    if (playerState.isPlaying) {
      pausePlayback()
      pauseTrack()
    } else {
      resumePlayback()
      resumeTrack()
    }
  }

  const handleNext = () => {
    skipNext()
    nextTrack()
  }

  const handlePrev = () => {
    skipPrevious()
    prevTrack()
  }

  const handlePlayFromQueue = (index: number) => {
    const track = queue[index]
    if (track) {
      playTrack(track.spotifyUri)
    }
  }

  return (
    <AnimatePresence>
      {roomState.introComplete && (
        <motion.div
          className={`fixed z-50 transition-all duration-300 ${
            roomState.playerExpanded
              ? 'bottom-0 left-0 right-0 md:left-auto md:right-0 md:w-96 md:h-[500px]'
              : 'bottom-20 left-4 md:left-6 md:bottom-6 w-[calc(100%-32px)] md:w-80'
          }`}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
        >
          <div className="glass rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <span className="text-xs text-[#9C8B7A] uppercase tracking-wider">
                {roomState.playerExpanded ? 'Now Playing' : 'Music'}
              </span>
              <button
                onClick={() => setPlayerExpanded(false)}
                className="p-1 hover:bg-white/10 rounded transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9C8B7A" strokeWidth="2">
                  <path d="m18 15-6-6-6 6" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className={`${roomState.playerExpanded ? 'p-6' : 'p-4'}`}>
              {/* Album Art */}
              <motion.div
                className={`relative mx-auto rounded-xl overflow-hidden shadow-lg bg-gradient-to-br from-[#8B6914] to-[#3D3225] ${
                  roomState.playerExpanded ? 'w-48 h-48' : 'w-full h-32'
                }`}
                animate={playerState.isPlaying ? { rotate: [0, 0.5, -0.5, 0] } : {}}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              >
                {playerState.currentTrack?.albumArt ? (
                  <Image
                    src={playerState.currentTrack.albumArt}
                    alt={playerState.currentTrack.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#E8DCC4" strokeWidth="1.5">
                      <path d="M9 18V5l12-2v13" />
                      <circle cx="6" cy="18" r="3" />
                      <circle cx="18" cy="16" r="3" />
                    </svg>
                  </div>
                )}
              </motion.div>

              {/* Track Info */}
              <div className="text-center mt-4">
                <h3 className="text-[#F5EFE6] font-medium text-sm truncate">
                  {playerState.currentTrack?.name || (playerState.isAuthenticated ? 'Select a song' : 'Connect Spotify')}
                </h3>
                <p className="text-[#9C8B7A] text-xs truncate mt-1">
                  {playerState.currentTrack?.artist || (playerState.isAuthenticated ? 'from the playlist' : 'Click Connect above')}
                </p>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="relative h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="absolute left-0 top-0 h-full bg-[#D4A574] rounded-full"
                    animate={playerState.isPlaying ? { scaleX: [1, 1.01, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                    style={{ width: `${(playerState.progress / (playerState.currentTrack?.duration || 1)) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-[10px] text-[#6C5B4A]">
                  <span>{formatTime(playerState.progress)}</span>
                  <span>{formatTime(playerState.currentTrack?.duration || 0)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-6 mt-4">
                <button onClick={handlePrev} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-[#9C8B7A]">
                    <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                  </svg>
                </button>

                <motion.button
                  onClick={handlePlayPause}
                  disabled={!playerState.isAuthenticated}
                  className="p-3 bg-[#D4A574] rounded-full hover:bg-[#E8B584] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  whileTap={{ scale: 0.95 }}
                >
                  {playerState.isPlaying ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-[#1A1612]">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-[#1A1612]">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </motion.button>

                <button onClick={handleNext} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-[#9C8B7A]">
                    <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Expanded Queue */}
            {roomState.playerExpanded && (
              <motion.div
                className="border-t border-white/5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="px-4 py-3">
                  <h4 className="text-xs text-[#6C5B4A] uppercase tracking-wider mb-3">Up Next</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {queue.slice(0, 5).map((track, index) => (
                      <div
                        key={track.id}
                        onClick={() => handlePlayFromQueue(index)}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                          track.id === playerState.currentTrack?.id ? 'bg-[#D4A574]/10' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="w-8 h-8 rounded bg-[#3D3225] flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-[#F5EFE6] truncate">{track.name}</p>
                          <p className="text-[10px] text-[#6C5B4A] truncate">{track.artist}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
