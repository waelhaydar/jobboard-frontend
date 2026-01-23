import { notFound, redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import PhoenixCallClient from './PhoenixCallClient'

interface PhoenixCallPageProps {
  params: {
    callId: string
  }
}

export const dynamic = 'force-dynamic'

const sanitizeCallId = (value: string) => value.replace(/[^a-zA-Z0-9-_]/g, '')

export default async function PhoenixCallPage({ params }: PhoenixCallPageProps) {
  const callParam = sanitizeCallId(params.callId)
  if (!callParam) {
    notFound()
  }

  // Calls feature not implemented with JSON storage
  notFound()
}
