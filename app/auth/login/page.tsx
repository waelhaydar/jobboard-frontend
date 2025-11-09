'use client'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import SignInSignUpModal from '../../../components/SignInSignUpModal'

export default function Login() {
  const [isModalOpen, setIsModalOpen] = useState(true)
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get('redirect')

  const openModal = () => {
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
  }

  return (
    <div className="max-w-md mx-auto bg-job-card-background-bg p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4">Log in</h2>
      {/* The button to open the modal is no longer needed if the modal is open by default */}
    <button
        onClick={openModal}
        className="btn btn-lg btn-primary w-full"
      >
        Open Login Modal
      </button> 
      {isModalOpen && (
        <SignInSignUpModal
          isSignedIn={false}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          redirectPath={redirectParam}
        />
      )}
    </div>
  )
}
