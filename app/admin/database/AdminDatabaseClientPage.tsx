"use client"
import { useState } from 'react'
import { toast } from 'sonner'
import AdminSidebar from '../../../components/AdminSidebar'

type EntityType = 'candidate' | 'employer' | 'job' | 'admin' | 'application' | 'notification'

interface BulkRecord {
  id: number
  displayName: string
}

type EntityType = 'candidate' | 'employer' | 'job' | 'admin' | 'application' | 'notification'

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
  const createInitialSelectionState = (): Record<EntityType, Set<number>> => ({
    candidate: new Set<number>(),
    employer: new Set<number>(),
    job: new Set<number>(),
    admin: new Set<number>(),
    application: new Set<number>(),
    notification: new Set<number>(),
  })
  const [selectedRows, setSelectedRows] = useState<Record<EntityType, Set<number>>>(createInitialSelectionState)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const isAllSelected = (entityType: EntityType, ids: number[]) => {
    if (!ids.length) {
      return false
    }
    return ids.every((rowId) => selectedRows[entityType]?.has(rowId))
  }

  const isRowSelected = (entityType: EntityType, id: number) => {
    return selectedRows[entityType]?.has(id) ?? false
  }

  const toggleSelectRow = (entityType: EntityType, id: number) => {
    setSelectedRows((prev) => {
      const nextSet = new Set(prev[entityType])
      if (nextSet.has(id)) {
        nextSet.delete(id)
      } else {
        nextSet.add(id)
      }
      return { ...prev, [entityType]: nextSet }
    })
  }

  const toggleSelectAllRows = (entityType: EntityType, ids: number[]) => {
    setSelectedRows((prev) => {
      const nextSet = new Set(prev[entityType])
      const everySelected = ids.every((rowId) => nextSet.has(rowId))
      if (everySelected) {
        ids.forEach((rowId) => nextSet.delete(rowId))
      } else {
        ids.forEach((rowId) => nextSet.add(rowId))
      }
      return { ...prev, [entityType]: nextSet }
    })
  }

  const clearSelection = (entityType: EntityType, id: number) => {
    setSelectedRows((prev) => {
      const nextSet = new Set(prev[entityType])
      nextSet.delete(id)
      return { ...prev, [entityType]: nextSet }
    })
  }

  const performDelete = async (entityType: EntityType, id: number, displayName: string, options?: { silent?: boolean }) => {
    try {
      const response = await fetch(`/api/admin/delete/${entityType}/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Update the state to reflect the deletion
        switch (entityType) {
          case 'candidate':
            setCandidates((prev) => prev.filter((item) => item.id !== id))
            break
          case 'employer':
            setEmployers((prev) => prev.filter((item) => item.id !== id))
            break
          case 'job':
            setJobs((prev) => prev.filter((item) => item.id !== id))
            break
          case 'admin':
            setAdmins((prev) => prev.filter((item) => item.id !== id))
            break
          case 'application':
            setApplications((prev) => prev.filter((item) => item.id !== id))
            break
          case 'notification':
            setNotifications((prev) => prev.filter((item) => item.id !== id))
            break
          default:
            break
        }
        clearSelection(entityType, id)
        if (!options?.silent) {
          setSuccessMessage(`${entityType} deleted successfully!`)
        }
      } else {
        const errorData = await response.json()
        setErrorMessage(`Failed to delete ${entityType}: ${errorData.error}`)
      }
    } catch (error) {
      console.error(`Error deleting ${entityType}:`, error)
      setErrorMessage(`An error occurred while deleting ${entityType}.`)
    }
  }

  const handleDelete = (entityType: EntityType, id: number, displayName: string) => {
    toast.custom(
      (t) => (
        <div className="w-full max-w-sm rounded-lg border border-border bg-white/80 p-4 shadow-lg text-center">
          <p className="text-sm text-foreground font-semibold">Delete this {entityType}?</p>
          <p className="text-xs text-muted-foreground mt-1">{displayName}</p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => toast.dismiss(t)}
              className="rounded-md border border-border px-3 py-1 text-xs font-medium text-foreground hover:bg-muted transition"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                toast.dismiss(t)
                performDelete(entityType, id, displayName)
              }}
              className="rounded-md bg-destructive px-3 py-1 text-xs font-semibold text-destructive-foreground hover:opacity-90 transition"
            >
              Delete
            </button>
          </div>
        </div>
      ),
      { duration: 60000, position: 'top-center' }
    )
  }

  const handleBulkDelete = (entityType: EntityType, records: BulkRecord[]) => {
    if (!records.length) {
      toast.error('Select at least one record to delete.')
      return
    }

    toast.custom(
      (t) => (
        <div className="w-full max-w-sm rounded-lg border border-border bg-white/80 p-4 shadow-lg text-center">
          <p className="text-sm text-foreground font-semibold">
            Delete {records.length} {entityType}
            {records.length === 1 ? '' : 's'}?
          </p>
          <p className="text-xs text-muted-foreground mt-1">This action cannot be undone.</p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => toast.dismiss(t)}
              className="rounded-md border border-border px-3 py-1 text-xs font-medium text-foreground hover:bg-muted transition"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                toast.dismiss(t)
                for (const record of records) {
                  await performDelete(entityType, record.id, record.displayName, { silent: true })
                }
                setSuccessMessage(
                  `Deleted ${records.length} ${entityType}${records.length === 1 ? '' : 's'} successfully!`
                )
              }}
              className="rounded-md bg-destructive px-3 py-1 text-xs font-semibold text-destructive-foreground hover:opacity-90 transition"
            >
              Delete
            </button>
          </div>
        </div>
      ),
      { duration: 60000, position: 'top-center' }
    )
  }

  const candidateIds = candidates.map((candidate) => candidate.id)
  const employerIds = employers.map((employer) => employer.id)
  const jobIds = jobs.map((job) => job.id)
  const adminIds = admins.map((admin) => admin.id)
  const applicationIds = applications.map((application) => application.id)
  const notificationIds = notifications.map((notification) => notification.id)

  const selectedCandidateRecords: BulkRecord[] = candidates
    .filter((candidate) => selectedRows.candidate.has(candidate.id))
    .map((candidate) => ({
      id: candidate.id,
      displayName: candidate.name || candidate.email || `Candidate ${candidate.id}`,
    }))

  const selectedEmployerRecords: BulkRecord[] = employers
    .filter((employer) => selectedRows.employer.has(employer.id))
    .map((employer) => ({
      id: employer.id,
      displayName: employer.name || employer.companyName || employer.email || `Employer ${employer.id}`,
    }))

  const selectedJobRecords: BulkRecord[] = jobs
    .filter((job) => selectedRows.job.has(job.id))
    .map((job) => ({
      id: job.id,
      displayName: job.title || `Job ${job.id}`,
    }))

  const selectedAdminRecords: BulkRecord[] = admins
    .filter((admin) => selectedRows.admin.has(admin.id))
    .map((admin) => ({
      id: admin.id,
      displayName: admin.name || admin.email || `Admin ${admin.id}`,
    }))

  const selectedApplicationRecords: BulkRecord[] = applications
    .filter((application) => selectedRows.application.has(application.id))
    .map((application) => ({
      id: application.id,
      displayName: `Application ${application.id}`,
    }))

  const selectedNotificationRecords: BulkRecord[] = notifications
    .filter((notification) => selectedRows.notification.has(notification.id))
    .map((notification) => ({
      id: notification.id,
      displayName: `Notification ${notification.id}`,
    }))

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/database" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-foreground">Candidates</h2>
            <div className="flex items-center gap-2">
              {selectedCandidateRecords.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedCandidateRecords.length} selected
                </span>
              )}
              <button
                type="button"
                onClick={() => handleBulkDelete('candidate', selectedCandidateRecords)}
                disabled={selectedCandidateRecords.length === 0}
                className="inline-flex items-center rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <input
                      type="checkbox"
                      aria-label="Select all candidates"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={isAllSelected('candidate', candidateIds)}
                      onChange={() => toggleSelectAllRows('candidate', candidateIds)}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {candidates.map(candidate => (
                  <tr key={candidate.id}>
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select candidate ${candidate.id}`}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        checked={isRowSelected('candidate', candidate.id)}
                        onChange={() => toggleSelectRow('candidate', candidate.id)}
                      />
                    </td>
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-foreground">Employers</h2>
            <div className="flex items-center gap-2">
              {selectedEmployerRecords.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedEmployerRecords.length} selected
                </span>
              )}
              <button
                type="button"
                onClick={() => handleBulkDelete('employer', selectedEmployerRecords)}
                disabled={selectedEmployerRecords.length === 0}
                className="inline-flex items-center rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <input
                      type="checkbox"
                      aria-label="Select all employers"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={isAllSelected('employer', employerIds)}
                      onChange={() => toggleSelectAllRows('employer', employerIds)}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {employers.map(employer => (
                  <tr key={employer.id}>
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select employer ${employer.id}`}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        checked={isRowSelected('employer', employer.id)}
                        onChange={() => toggleSelectRow('employer', employer.id)}
                      />
                    </td>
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-foreground">Jobs</h2>
            <div className="flex items-center gap-2">
              {selectedJobRecords.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedJobRecords.length} selected
                </span>
              )}
              <button
                type="button"
                onClick={() => handleBulkDelete('job', selectedJobRecords)}
                disabled={selectedJobRecords.length === 0}
                className="inline-flex items-center rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <input
                      type="checkbox"
                      aria-label="Select all jobs"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={isAllSelected('job', jobIds)}
                      onChange={() => toggleSelectAllRows('job', jobIds)}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Employer</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select job ${job.id}`}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        checked={isRowSelected('job', job.id)}
                        onChange={() => toggleSelectRow('job', job.id)}
                      />
                    </td>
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-foreground">Admins</h2>
            <div className="flex items-center gap-2">
              {selectedAdminRecords.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedAdminRecords.length} selected
                </span>
              )}
              <button
                type="button"
                onClick={() => handleBulkDelete('admin', selectedAdminRecords)}
                disabled={selectedAdminRecords.length === 0}
                className="inline-flex items-center rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <input
                      type="checkbox"
                      aria-label="Select all admins"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={isAllSelected('admin', adminIds)}
                      onChange={() => toggleSelectAllRows('admin', adminIds)}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {admins.map(admin => (
                  <tr key={admin.id}>
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select admin ${admin.id}`}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        checked={isRowSelected('admin', admin.id)}
                        onChange={() => toggleSelectRow('admin', admin.id)}
                      />
                    </td>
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-foreground">Applications</h2>
            <div className="flex items-center gap-2">
              {selectedApplicationRecords.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedApplicationRecords.length} selected
                </span>
              )}
              <button
                type="button"
                onClick={() => handleBulkDelete('application', selectedApplicationRecords)}
                disabled={selectedApplicationRecords.length === 0}
                className="inline-flex items-center rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <input
                      type="checkbox"
                      aria-label="Select all applications"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={isAllSelected('application', applicationIds)}
                      onChange={() => toggleSelectAllRows('application', applicationIds)}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Job ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate ID</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-card/80 divide-y divide-border">
                {applications.map(application => (
                  <tr key={application.id}>
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select application ${application.id}`}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        checked={isRowSelected('application', application.id)}
                        onChange={() => toggleSelectRow('application', application.id)}
                      />
                    </td>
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold text-foreground">Notifications</h2>
            <div className="flex items-center gap-2">
              {selectedNotificationRecords.length > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedNotificationRecords.length} selected
                </span>
              )}
              <button
                type="button"
                onClick={() => handleBulkDelete('notification', selectedNotificationRecords)}
                disabled={selectedNotificationRecords.length === 0}
                className="inline-flex items-center rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete selected
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/80">
                <tr>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <input
                      type="checkbox"
                      aria-label="Select all notifications"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={isAllSelected('notification', notificationIds)}
                      onChange={() => toggleSelectAllRows('notification', notificationIds)}
                    />
                  </th>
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
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select notification ${notification.id}`}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        checked={isRowSelected('notification', notification.id)}
                        onChange={() => toggleSelectRow('notification', notification.id)}
                      />
                    </td>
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
        </div>
      </main>
    </div>
  )
}
