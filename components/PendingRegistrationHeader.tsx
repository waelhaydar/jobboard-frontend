import React from 'react'

interface PendingRegistrationHeaderProps {
  onLogout: () => void
  isLoggingOut?: boolean
}

export const PendingRegistrationHeader: React.FC<PendingRegistrationHeaderProps> = ({
  onLogout,
  isLoggingOut = false
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 bg-card/80 backdrop-blur-md border-b border-border p-4 md:p-6 flex justify-between items-center px-4 sm:px-6 lg:px-8 z-50">
      {/* Logo */}
      <div className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
        JobBoard
      </div>
      
      {/* Status and Logout */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium px-3 py-1.5 rounded-full bg-warning/10 text-warning border border-warning/20">
          Complete Registration Required
        </span>
        <button
          onClick={onLogout}
          disabled={isLoggingOut}
          className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg font-medium hover:bg-destructive/90 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>
    </header>
  )
}