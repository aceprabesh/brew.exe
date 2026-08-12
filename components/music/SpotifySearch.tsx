'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useRoom } from '@/context/RoomContext'
import { useMusic } from '@/context/MusicContext'
import { playTrack } from '@/lib/spotify/client'

export default function SpotifySearch() {
  const { roomState, setSearchOpen } = useRoom()
  const { setSearchResults, searchResults } = useMusic()
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(`/api/spotify/search?q=${encodeURIComponent(searchQuery)}&type=track&limit=20`)
      const data = await response.json()

      if (data.tracks?.items) {
        const results = data.tracks.items.map((track: any) => ({
          id: track.id,
          name: track.name,
          artist: track.artists.map((a: any) => a.name).join(', '),
          album: track.album.name,
          albumArt: track.album.images[0]?.url || '',
          duration: Math.floor(track.duration_ms / 1000),
          spotifyUri: track.uri,
        }))
        setSearchResults(results)
      }
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    } finally {
      setIsLoading(false)
    }
  }, [setSearchResults])

  // Debounced search
  const handleInputChange = (value: string) => {
    setQuery(value)
    const timer = setTimeout(() => handleSearch(value), 300)
    return () => clearTimeout(timer)
  }

  const handlePlayTrack = (track: any) => {
    playTrack(track.spotifyUri)
    setSearchOpen(false)
  }

  return (
    <AnimatePresence>
      {roomState.searchOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 md:pt-32 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60"
            onClick={() => setSearchOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Search Panel */}
          <motion.div
            className="relative w-full max-w-md glass rounded-2xl overflow-hidden"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-4 border-b border-white/5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9C8B7A" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Search artist, song or playlist..."
                className="flex-1 bg-transparent text-[#F5EFE6] placeholder-[#6C5B4A] text-sm outline-none"
                autoFocus
              />
              <button onClick={() => setSearchOpen(false)} className="p-1 hover:bg-white/5 rounded transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6C5B4A" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto">
              {isLoading ? (
                <div className="p-8 text-center">
                  <div className="w-6 h-6 border-2 border-[#D4A574] border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              ) : searchResults.length > 0 ? (
                <div className="py-2">
                  {searchResults.map((track, index) => (
                    <motion.button
                      key={track.id}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handlePlayTrack(track)}
                    >
                      <div className="w-10 h-10 rounded bg-[#3D3225] flex-shrink-0 overflow-hidden">
                        {track.albumArt ? (
                          <Image src={track.albumArt} alt="" width={40} height={40} className="object-cover" />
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
                        <p className="text-sm text-[#F5EFE6] truncate">{track.name}</p>
                        <p className="text-xs text-[#6C5B4A] truncate">{track.artist}</p>
                      </div>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4A574" strokeWidth="2">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </motion.button>
                  ))}
                </div>
              ) : query ? (
                <div className="p-8 text-center text-[#6C5B4A] text-sm">
                  No results found
                </div>
              ) : (
                <div className="p-8 text-center text-[#6C5B4A] text-sm">
                  Search for your favorite music
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
