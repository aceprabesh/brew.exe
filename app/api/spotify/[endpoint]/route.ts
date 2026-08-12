import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(
  request: Request,
  { params }: { params: { endpoint: string } }
) {
  const cookieStore = cookies()
  const accessToken = cookieStore.get('spotify_access_token')?.value

  if (!accessToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const endpoint = params.endpoint
  const { searchParams } = new URL(request.url)
  const queryString = searchParams.toString()

  const spotifyUrl = queryString
    ? `https://api.spotify.com/v1/${endpoint}?${queryString}`
    : `https://api.spotify.com/v1/${endpoint}`

  const response = await fetch(spotifyUrl, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  })

  if (response.status === 401) {
    // Token expired - try to refresh
    const refreshToken = cookieStore.get('spotify_refresh_token')?.value
    if (refreshToken) {
      const refreshResponse = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
          ).toString('base64')}`
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        })
      })

      if (refreshResponse.ok) {
        const newTokens = await refreshResponse.json()
        const nextResponse = NextResponse.json(await response.json())
        nextResponse.cookies.set('spotify_access_token', newTokens.access_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: newTokens.expires_in
        })
        return nextResponse
      }
    }
    return NextResponse.json({ error: 'Token expired' }, { status: 401 })
  }

  const data = await response.json()
  return NextResponse.json(data)
}

export async function POST(
  request: Request,
  { params }: { params: { endpoint: string } }
) {
  const cookieStore = cookies()
  const accessToken = cookieStore.get('spotify_access_token')?.value

  if (!accessToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const endpoint = params.endpoint
  const body = await request.json()

  const response = await fetch(`https://api.spotify.com/v1/${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  const data = await response.json()
  return NextResponse.json(data)
}

export async function PUT(
  request: Request,
  { params }: { params: { endpoint: string } }
) {
  const cookieStore = cookies()
  const accessToken = cookieStore.get('spotify_access_token')?.value

  if (!accessToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const endpoint = params.endpoint
  const body = await request.json()

  const response = await fetch(`https://api.spotify.com/v1/${endpoint}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  return new NextResponse(null, { status: response.status })
}
