import { redirect } from 'next/navigation'

interface LegacyApplicationDetailPageProps {
  params: {
    jobtitle: string
    candidatename: string
  }
}

export default function LegacyApplicationDetailPage({
  params: { jobtitle, candidatename },
}: LegacyApplicationDetailPageProps) {
  const nextPath = `/employer/${encodeURIComponent(jobtitle)}/${encodeURIComponent(candidatename)}`
  redirect(nextPath)
}
