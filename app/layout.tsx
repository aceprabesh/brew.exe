import type { Metadata } from 'next'
import './globals.css'
import { RoomProvider } from '@/context/RoomContext'
import { MusicProvider } from '@/context/MusicContext'

export const metadata: Metadata = {
  title: 'brew.exe — A little space to slow down',
  description: 'An interactive 3D coffee room with Spotify integration',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        <MusicProvider>
          <RoomProvider>
            {children}
          </RoomProvider>
        </MusicProvider>
      </body>
    </html>
  )
}
