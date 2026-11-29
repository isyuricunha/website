import { NextResponse } from 'next/server'

import { getLatestMascotPost } from '@/lib/mascot-latest-post'

export const dynamic = 'force-dynamic'
const cacheHeaders = { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' }

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    return NextResponse.json(getLatestMascotPost(searchParams.get('locale')), {
      headers: cacheHeaders
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch latest post' }, { status: 500 })
  }
}
