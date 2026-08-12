// Spotify Web Playback SDK Client
// https://developer.spotify.com/documentation/web-playback-sdk

declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady: () => void
    Spotify: {
      Player: new (options: SpotifyPlayerOptions) => SpotifyPlayer
    }
  }
}

interface SpotifyPlayerOptions {
  name: string
  getOAuthToken: (cb: (token: string) => void) => void
  volume?: number
}

export interface SpotifyPlayer {
  connect(): Promise<boolean>
  disconnect(): void
  addListener(event: string, callback: (state: any) => void): void
  removeListener(event: string): void
  getCurrentState(): Promise<any>
  setVolume(volume: number): Promise<void>
  pause(): Promise<void>
  resume(): Promise<void>
  togglePlay(): Promise<void>
  seek(positionMs: number): Promise<void>
  previousTrack(): Promise<void>
  nextTrack(): Promise<void>
}

let player: SpotifyPlayer | null = null
let token: string = ''
let deviceId: string = ''

export function loadSpotifySDK(): Promise<void> {
  return new Promise((resolve) => {
    if (document.getElementById('spotify-sdk')) {
      if (window.Spotify) { resolve(); return; }
    }

    window.onSpotifyWebPlaybackSDKReady = () => resolve()

    const script = document.createElement('script')
    script.id = 'spotify-sdk'
    script.src = 'https://sdk.scdn.co/spotify-player.js'
    document.head.appendChild(script)
  })
}

export async function createSpotifyPlayer(
  accessToken: string,
  onStateChange: (state: any) => void,
  onReady: (deviceId: string) => void,
  onError: (error: any) => void
): Promise<SpotifyPlayer | null> {
  token = accessToken

  await loadSpotifySDK()

  return new Promise((resolve) => {
    player = new window.Spotify.Player({
      name: 'brew.exe',
      getOAuthToken: (cb) => cb(token),
      volume: 0.5,
    })

    player.addListener('initialization_error', ({ message }: any) => onError({ message, type: 'initialization' }))
    player.addListener('authentication_error', ({ message }: any) => onError({ message, type: 'authentication' }))
    player.addListener('account_error', ({ message }: any) => onError({ message, type: 'account' }))
    player.addListener('playback_error', ({ message }: any) => onError({ message, type: 'playback' }))

    player.addListener('player_state_changed', (state) => {
      onStateChange(state)
    })

    player.addListener('ready', ({ device_id }: { device_id: string }) => {
      deviceId = device_id
      onReady(device_id)
    })

    player.addListener('not_ready', () => {
      deviceId = ''
    })

    player.connect().then((connected) => {
      resolve(connected ? player : null)
    })
  })
}

export async function playTrack(uri: string): Promise<void> {
  if (!deviceId || !token) return

  await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ uris: [uri] }),
  })
}

export async function pausePlayback(): Promise<void> {
  if (!player) return
  await player.pause()
}

export async function resumePlayback(): Promise<void> {
  if (!player) return
  await player.resume()
}

export async function skipNext(): Promise<void> {
  if (!player) return
  await player.nextTrack()
}

export async function skipPrevious(): Promise<void> {
  if (!player) return
  await player.previousTrack()
}

export function destroyPlayer(): void {
  if (player) {
    player.disconnect()
    player = null
  }
}

export function getPlayer(): SpotifyPlayer | null {
  return player
}
