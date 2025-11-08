import { useEffect, useState } from 'react'

interface EmployerFlamesData {
  id: number
  companyName: string
  email: string
  phoenixFlames: number
  createdAt: string
}

export default function PhoenixFlamesData() {
  const [flamesData, setFlamesData] = useState<EmployerFlamesData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFlamesData()
  }, [])

  const fetchFlamesData = async () => {
    try {
      const response = await fetch('/api/admin/phoenix-flames-data')
      if (response.ok) {
        const data = await response.json()
        setFlamesData(data)
      } else {
        const errorData = await response.json()
        setError(`Error ${response.status}: ${errorData.message || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error fetching Phoenix Flames data:', error)
      setError('Network error: Unable to fetch data from backend')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="p-8">Loading Phoenix Flames Data...</div>
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <strong>Error:</strong> {error}
      </div>
    )
  }

  return (
    <section className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Phoenix Flames Sales & Usage ({flamesData.length})</h2>
        <button
          onClick={() => {
            setLoading(true)
            setError(null)
            fetchFlamesData()
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-card/80 border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-4 py-2">Employer ID</th>
              <th className="border px-4 py-2">Company Name</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Phoenix Flames</th>
              <th className="border px-4 py-2">Member Since</th>
            </tr>
          </thead>
          <tbody>
            {flamesData.map((employer) => (
              <tr key={employer.id}>
                <td className="border px-4 py-2">{employer.id}</td>
                <td className="border px-4 py-2">{employer.companyName}</td>
                <td className="border px-4 py-2">{employer.email}</td>
                <td className="border px-4 py-2">{employer.phoenixFlames}</td>
                <td className="border px-4 py-2">{new Date(employer.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}