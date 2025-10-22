"use client";

import { useState } from 'react'
import JobPostForm from '../../../JobPostForm'
import { ApplicationStatus } from '@prisma/client'

interface ApplicationDetailClientPageProps {
  application: any // Replace 'any' with the actual type of application
  jobtitle: string
  candidatename: string
}

export default function ApplicationDetailClientPage({
  application,
  jobtitle,
  candidatename,
}: ApplicationDetailClientPageProps) {
  const [status, setStatus] = useState<ApplicationStatus | null>(
    application.status,
  )
  const [showJobPostForm, setShowJobPostForm] = useState(false)

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    setStatus(newStatus)
    // Update status in the database
    await fetch(`/api/applications/${application.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: newStatus }),
    })
  }

  const handleSaveJobPost = () => {
    setShowJobPostForm(false)
    // Potentially refresh application data or show a success message
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-md">
        <h1 className="mb-4 text-3xl font-bold text-gray-800">
          Application Details
        </h1>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="text-gray-600">
              <span className="font-semibold">Job Title:</span>
              {decodeURIComponent(jobtitle)}
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">Candidate Name:</span>
              {decodeURIComponent(candidatename)}
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">Employer:</span>
              {application.job.employer.name}
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">Applied On:</span>
              {new Date(application.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700"
            >
              Application Status:
            </label>
            <select
              id="status"
              name="status"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              value={status || ''}
              onChange={(e) =>
                handleStatusChange(e.target.value as ApplicationStatus)
              }
            >
              {Object.values(ApplicationStatus).map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="mb-2 text-xl font-semibold text-gray-800">
            Resume Analysis
          </h2>
          <p className="text-gray-700">
            <span className="font-semibold">Score:</span> {application.score}
            / 100
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Email:</span>
            {application.extractedEmail}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Phone:</span>
            {application.extractedPhone}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Skills:</span>
            {application.extractedSkills}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Resume Path:</span>
            {application.resumePath}
          </p>
        </div>

        <div className="mb-6">
          <h2 className="mb-2 text-xl font-semibold text-gray-800">
            Resume Text Preview
          </h2>
          <div className="max-h-96 overflow-y-auto rounded-md bg-gray-50 p-4 text-gray-700 shadow-inner">
            <p className="whitespace-pre-wrap">
              {application.extractedText}
            </p>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            onClick={() => setShowJobPostForm(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Edit Job Post
          </button>
          <button className="rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2">
            Download Resume
          </button>
        </div>

        {showJobPostForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-lg">
              <h2 className="mb-4 text-2xl font-bold">Edit Job Post</h2>
              <JobPostForm
                employerId={application.job.employerId}
                job={application.job}
                onSuccess={handleSaveJobPost}
                onCancel={() => setShowJobPostForm(false)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}