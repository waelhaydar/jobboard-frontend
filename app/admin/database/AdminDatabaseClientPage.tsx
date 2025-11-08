"use client"
import { useState } from 'react'
import AdminSidebar from '../../../components/AdminSidebar'

export default function AdminDatabaseClientPage({
  initialCandidates,
  initialEmployers,
  initialJobs,
  initialAdmins,
  initialApplications,
  initialNotifications,
}) {
  const [candidates, setCandidates] = useState(initialCandidates)
  const [employers, setEmployers] = useState(initialEmployers)
  const [jobs, setJobs] = useState(initialJobs)
  const [admins, setAdmins] = useState(initialAdmins)
  const [applications, setApplications] = useState(initialApplications)
  const [notifications, setNotifications] = useState(initialNotifications)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleDelete = async (entityType, id, displayName) => {
    if (!confirm(`Are you sure you want to delete this ${entityType}: ${displayName}?`)) {
      return
    }

    try {
      const response = await fetch(`/api/admin/delete/${entityType}/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Update the state to reflect the deletion
        switch (entityType) {
          case 'candidate':
            setCandidates(candidates.filter(item => item.id !== id))
            break
          case 'employer':
            setEmployers(employers.filter(item => item.id !== id))
            break
          case 'job':
            setJobs(jobs.filter(item => item.id !== id))
            break
          case 'admin':
            setAdmins(admins.filter(item => item.id !== id))
            break
          case 'application':
            setApplications(applications.filter(item => item.id !== id))
            break
          case 'notification':
            setNotifications(notifications.filter(item => item.id !== id))
            break
          default:
            break
        }
        setSuccessMessage(`${entityType} deleted successfully!`)
      } else {
        const errorData = await response.json()
        setErrorMessage(`Failed to delete ${entityType}: ${errorData.error}`)
      }
    } catch (error) {
      console.error(`Error deleting ${entityType}:`, error)
      setErrorMessage(`An error occurred while deleting ${entityType}.`)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/database" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Database management</h1>
          <p className="text-sm text-muted-foreground mt-1">Administer raw records across the platform. Delete entries directly when customer support requests it.</p>
        </div>

        {successMessage && (
          <div className="border border-emerald-200 bg-emerald-50 text-emerald-700 px-4 py-3 rounded-lg mb-4 text-sm" role="alert">
            <strong className="font-bold">Success!</strong>
            <span className="block sm:inline"> {successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="border border-red-200 bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> {errorMessage}</span>
          </div>
        )}

        {/* Candidates Section */}
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Candidates</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {candidates.map(candidate => (
                  <tr key={candidate.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{candidate.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{candidate.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{candidate.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete('candidate', candidate.id, candidate.name)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Employers Section */}
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Employers</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {employers.map(employer => (
                  <tr key={employer.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{employer.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{employer.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{employer.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete('employer', employer.id, employer.name)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Jobs Section */}
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Jobs</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Employer</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{job.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{job.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{job.employer.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete('job', job.id, job.title)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Admins Section */}
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Admins</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {admins.map(admin => (
                  <tr key={admin.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{admin.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{admin.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{admin.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete('admin', admin.id, admin.name)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Applications Section */}
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Applications</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Job ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate ID</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {applications.map(application => (
                  <tr key={application.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{application.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{application.jobId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{application.candidateId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete('application', application.id, `Application ${application.id}`)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Notifications Section */}
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Notifications</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Body</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Audience</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Read</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Created</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {notifications.map(notification => (
                  <tr key={notification.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{notification.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{notification.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground max-w-xs truncate" title={notification.body}>{notification.body}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {notification.admin
                        ? 'Admin'
                        : notification.employerId
                        ? `Employer #${notification.employerId}`
                        : notification.candidateId
                        ? `Candidate #${notification.candidateId}`
                        : 'General'}
                      {notification.jobId && (
                        <span className="ml-2 text-xs text-muted-foreground">Job #{notification.jobId}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {notification.read ? 'Yes' : 'No'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {new Date(notification.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete('notification', notification.id, `Notification ${notification.id}`)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
