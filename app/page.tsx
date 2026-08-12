'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import IntroScreen from '@/components/ui/IntroScreen'
import MinimalControls from '@/components/ui/MinimalControls'
import MusicPlayer from '@/components/music/MusicPlayer'
import SpotifySearch from '@/components/music/SpotifySearch'
import Playlist from '@/components/music/Playlist'
import SpotifyConnect from '@/components/music/SpotifyConnect'
import { useMusic } from '@/context/MusicContext'
import { createSpotifyPlayer } from '@/lib/spotify/client'

const CoffeeRoom = dynamic(() => import('@/components/scene/CoffeeRoom'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#1A1612]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#D4A574] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#9C8B7A] text-sm">Brewing...</p>
      </div>
    </div>
  ),
})

export default function Home() {
  const { setIsAuthenticated, setIsReady, setCurrentTrack, setIsPlaying } = useMusic()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for auth callback
    const urlParams = new URLSearchParams(window.location.search)
    const success = urlParams.get('success')
    const error = urlParams.get('error')

    if (success) {
      setIsAuthenticated(true)
      window.history.replaceState({}, '', '/')
    }

    if (error) {
      console.error('Spotify auth error:', error)
      window.history.replaceState({}, '', '/')
    }

    // Initialize Spotify player if authenticated
    const initPlayer = async () => {
      try {
        const tokenResponse = await fetch('/api/auth/token')
        if (tokenResponse.ok) {
          const { access_token } = await tokenResponse.json()
          if (access_token) {
            setIsAuthenticated(true)

            await createSpotifyPlayer(
              access_token,
              (state) => {
                if (state) {
                  setIsPlaying(!state.paused)
                  if (state.track_window?.current_track) {
                    const track = state.track_window.current_track
                    setCurrentTrack({
                      id: track.id,
                      name: track.name,
                      artist: track.artists[0]?.name || '',
                      album: track.album?.name || '',
                      albumArt: track.album?.images[0]?.url || '',
                      duration: Math.floor((track.duration_ms || 0) / 1000),
                      spotifyUri: track.uri,
                    })
                  }
                }
              },
              (deviceId) => {
                console.log('Spotify player ready:', deviceId)
                setIsReady(true)
                setIsLoading(false)
              },
              (error) => {
                console.error('Spotify player error:', error)
                setIsLoading(false)
              }
            )
            return
          }
        }
      } catch (e) {
        console.log('No stored token or error:', e)
      }
      setIsLoading(false)
    }

    initPlayer()
  }, [setIsAuthenticated, setIsReady, setCurrentTrack, setIsPlaying])

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#1A1612]">
      {/* 3D Room */}
      <div className="absolute inset-0">
        <CoffeeRoom />
      </div>

      {/* UI Overlays */}
      <IntroScreen />
      <MinimalControls />
      <MusicPlayer />
      <SpotifySearch />
      <Playlist />
      {!isLoading && <SpotifyConnect />}

      {/* Drag hint */}
      <DragHint />
    </main>
  )
}

function DragHint() {
  const [show, setShow] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  if (!show) return null

  return (
    <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-30 pointer-events-none">
      <div className="bg-[#2A2420]/80 backdrop-blur-sm px-4 py-2 rounded-full border border-white/5 animate-pulse">
        <p className="text-[#9C8B7A] text-xs">Drag to look around</p>
      </div>
    </div>
  )
}
