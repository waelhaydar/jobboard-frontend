import { redirect } from 'next/navigation'

interface LegacyJobApplicationsPageProps {
  params: { jobtitle: string }
}

export default function LegacyJobApplicationsPage({
  params: { jobtitle },
}: LegacyJobApplicationsPageProps) {
  const nextPath = `/employer/${encodeURIComponent(jobtitle)}`
  redirect(nextPath)
}
