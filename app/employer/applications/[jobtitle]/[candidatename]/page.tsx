import { getApplicationData } from '../../../../../lib/getApplicationData'
import ApplicationDetailClientPage from './ApplicationDetailClientPage'

interface ApplicationDetailPageProps {
  params: {
    jobtitle: string
    candidatename: string
  }
}

export default async function ApplicationDetailPage({
  params: { jobtitle, candidatename },
}: ApplicationDetailPageProps) {
  const application = await getApplicationData(jobtitle, candidatename)

  if (!application) {
    return <div>Application not found.</div>
  }

  return (
    <ApplicationDetailClientPage
      application={application}
      jobtitle={jobtitle}
      candidatename={candidatename}
    />
  )
}
