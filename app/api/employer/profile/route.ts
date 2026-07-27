import { NextResponse } from 'next/server'
import { Buffer } from 'buffer'
import { employerStorage, notificationStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function PUT(req: Request){
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult) return authResult
    if (!['employer', 'employer_pending'].includes(authResult.type)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const employerEntity = authResult.employer
    if (!employerEntity) {
      return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
    }

    const formData = await req.formData()
    const rawFields = {
      companyName: formData.get('companyName'),
      email: formData.get('email'),
      companyDescription: formData.get('companyDescription'),
      website: formData.get('website'),
      phone: formData.get('phone'),
      address: formData.get('address'),
      industry: formData.get('industry'),
      companySize: formData.get('companySize'),
      hrName: formData.get('hrName'),
      hrEmail: formData.get('hrEmail'),
      hrTitle: formData.get('hrTitle'),
      hrWhatsPhone: formData.get('hrWhatsPhone'),
    } as Record<string, FormDataEntryValue | null>
    const image = formData.get('image') as File | null
    const typeRaw = formData.get('type')

    const missingEntry = Object.entries(rawFields).find(
      ([, value]) => typeof value !== 'string' || value.trim().length === 0,
    )

    if (missingEntry) {
      return NextResponse.json(
        { error: `Field '${missingEntry[0]}' is required.` },
        { status: 400 },
      )
    }

    const fields = Object.fromEntries(
      Object.entries(rawFields).map(([key, value]) => [key, (value as string).trim()]),
    ) as Record<
      'companyName' | 'email' | 'companyDescription' | 'website' | 'phone' | 'address' | 'industry' | 'companySize' | 'hrName' | 'hrEmail' | 'hrTitle' | 'hrWhatsPhone',
      string
    >

    let nextType: string | undefined
    if (typeof typeRaw === 'string' && typeRaw.trim()) {
      const normalized = typeRaw.trim().toUpperCase()
      const validTypes = ['STARTUP', 'SME', 'ENTERPRISE', 'GOVERNMENT', 'NGO', 'COMPANY', 'AGENCY']
      if (validTypes.includes(normalized)) {
        nextType = normalized
      } else {
        return NextResponse.json({ error: 'Invalid employer type' }, { status: 400 })
      }
    }

    let imageUrl: string | undefined
    if (image) {
      const mimeType = image.type || 'image/png'
      if (!mimeType.startsWith('image/')) {
        return NextResponse.json({ error: 'Only image uploads are supported.' }, { status: 400 })
      }

      const maxBytes = 5 * 1024 * 1024 // 5MB
      if (image.size > maxBytes) {
        return NextResponse.json({ error: 'Image is too large. Please upload files under 5MB.' }, { status: 400 })
      }

      const bytes = await image.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const base64 = buffer.toString('base64')
      imageUrl = `data:${mimeType};base64,${base64}`
    }

    const wasRejected = employerEntity.approvalStatus === 'rejected'

    const updatedEmployer = {
      ...employerEntity,
      ...fields,
      ...(imageUrl && { imageUrl }),
      ...(nextType ? { type: nextType } : {}),
      ...(wasRejected
        ? {
            approvalStatus: 'pending',
            approved: false,
            rejectionReason: null,
            rejectedAt: null,
          }
        : {})
    }
    
    await employerStorage.update(employerEntity.id, updatedEmployer)

    if (wasRejected) {
      await notificationStorage.create({
        title: 'Employer profile resubmitted',
        body: `Employer "${updatedEmployer.companyName}" updated their profile for re-review.`,
        admin: true,
        employerId: updatedEmployer.id,
        actionUrl: `/admin/employers/${updatedEmployer.id}`,
        createdAt: new Date().toISOString(),
      })
    }

    return NextResponse.json({ employer: updatedEmployer, resubmitted: wasRejected })
  } catch (error) {
    console.error('Error updating employer profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}