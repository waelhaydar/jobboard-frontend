import { jobStorage, applicationStorage } from '../../lib/jsonStorage'
import { authMiddleware } from '../../lib/authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function EmployerPage() {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || (authResult.type !== 'employer' && authResult.type !== 'employer_pending')) {
    redirect('/auth/login')
  }

  const allJobs = await jobStorage.findAll()
  const jobs = allJobs.filter(job => job.employerId === authResult.employer.id)

  const allApplications = await applicationStorage.findAll()
  const applications = allApplications.filter(app => app.employerId === authResult.employer.id)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Active Jobs</h3>
          <p className="text-3xl font-bold text-blue-600">{jobs.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Applications</h3>
          <p className="text-3xl font-bold text-green-600">{applications.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Phoenix Flames</h3>
          <p className="text-3xl font-bold text-orange-600">{authResult.employer.phoenixFlames || 0}</p>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Recent Jobs</h3>
        {jobs.length > 0 ? (
          <div className="space-y-3">
            {jobs.slice(0, 5).map(job => (
              <div key={job.id} className="flex justify-between items-center p-3 border rounded">
                <div>
                  <h4 className="font-medium">{job.title}</h4>
                  <p className="text-sm text-gray-600">{job.location}</p>
                </div>
                <span className="text-sm text-gray-500">{job.createdAt}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No jobs posted yet.</p>
        )}
      </div>
    </div>
  )
}