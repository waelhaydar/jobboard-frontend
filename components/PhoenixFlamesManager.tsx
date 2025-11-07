'use client'
import { useState } from 'react'
import { toast } from 'sonner'

interface PhoenixFlamesManagerProps {
  employerId: number
  currentFlames: number
}

export default function PhoenixFlamesManager({
  employerId,
  currentFlames,
}: PhoenixFlamesManagerProps) {
  const [flamesToAdd, setFlamesToAdd] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const handleUpdateFlames = async (type: 'add' | 'remove') => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/employers/update-flames', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employerId,
          flames: type === 'add' ? flamesToAdd : -flamesToAdd,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update Phoenix Flames')
      }

      const data = await response.json()
      toast.success(data.message)
      // Optionally, refresh the page or update the currentFlames state
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
      setFlamesToAdd(0)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">Current Phoenix Flames: {currentFlames}</p>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={flamesToAdd}
          onChange={(e) => setFlamesToAdd(Number(e.target.value))}
          className="input input-bordered w-24"
          min="0"
          disabled={isLoading}
        />
        <button
          onClick={() => handleUpdateFlames('add')}
          className="btn btn-md btn-primary"
          disabled={isLoading || flamesToAdd <= 0}
        >
          Add Flames
        </button>
        <button
          onClick={() => handleUpdateFlames('remove')}
          className="btn btn-md btn-secondary"
          disabled={isLoading || flamesToAdd <= 0 || currentFlames - flamesToAdd < 0}
        >
          Remove Flames
        </button>
      </div>
    </div>
  )
}