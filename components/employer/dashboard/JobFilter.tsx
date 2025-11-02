'use client'

import { DashboardJob } from './types'

interface JobFilterProps {
  jobs: DashboardJob[]
  selectedJob: string
  onJobChange: (jobId: string) => void
}

export function JobFilter({ jobs, selectedJob, onJobChange }: JobFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onJobChange('')}
        className={`badge ${selectedJob === '' ? 'badge-primary' : 'badge-outline'} cursor-pointer`}
      >
        All Jobs
      </button>
      {(jobs || []).map((job) => (
        <button
          key={job.id}
          onClick={() => onJobChange(job.id)}
          className={`badge ${selectedJob === job.id ? 'badge-primary' : 'badge-outline'} cursor-pointer`}
        >
          {job.title}
        </button>
      ))}
    </div>
  )
}
