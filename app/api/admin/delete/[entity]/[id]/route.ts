import { candidateStorage, employerStorage, jobStorage, adminStorage, applicationStorage, notificationStorage } from '../../../../../../lib/jsonStorage'
import { getServerAuthContext } from '../../../../../../lib/serverAuth'

export const dynamic = 'force-dynamic'
export async function DELETE(request: Request, { params }: { params: { entity: string, id: string } }) {
  const { entity } = await getServerAuthContext()

  if (!entity || entity.type !== 'admin') {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const { entity: entityType, id: idString } = params
  const id = parseInt(idString)

  try {
    let success = false
    switch (entityType) {
      case 'candidate':
        success = await candidateStorage.delete(id)
        break
      case 'employer':
        success = await employerStorage.delete(id)
        break
      case 'job':
        success = await jobStorage.delete(idString)
        break
      case 'admin':
        success = await adminStorage.delete(id)
        break
      case 'application':
        success = await applicationStorage.delete(id)
        break
      case 'notification':
        success = await notificationStorage.delete(id)
        break
      default:
        return new Response(JSON.stringify({ error: 'Invalid entity type' }), { status: 400 })
    }
    
    if (!success) {
      return new Response(JSON.stringify({ error: `${entityType} not found` }), { status: 404 })
    }
    
    return new Response(JSON.stringify({ message: `${entityType} with ID ${id} deleted successfully` }), { status: 200 })
  } catch (error) {
    console.error(`Error deleting ${entityType} with ID ${id}:`, error)
    return new Response(JSON.stringify({ error: `Failed to delete ${entityType}` }), { status: 500 })
  }
}