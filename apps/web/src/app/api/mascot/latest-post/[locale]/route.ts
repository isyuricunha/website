import { i18n } from '@isyuricunha/i18n/config'
import { NextResponse } from 'next/server'

import { getLatestMascotPost } from '@/lib/mascot-latest-post'

export const dynamic = 'force-static'
export const dynamicParams = false

export const generateStaticParams = () => i18n.locales.map((locale) => ({ locale }))

export async function GET(_request: Request, context: { params: Promise<{ locale: string }> }) {
  const { locale } = await context.params
  return NextResponse.json(getLatestMascotPost(locale))
}
