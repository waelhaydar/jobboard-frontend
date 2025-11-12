import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { EmployerType } from '@prisma/client'
export const dynamic = 'force-dynamic'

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

    let nextType: EmployerType | undefined
    if (typeof typeRaw === 'string' && typeRaw.trim()) {
      const normalized = typeRaw.trim().toUpperCase()
      if (normalized in EmployerType) {
        nextType = EmployerType[normalized as keyof typeof EmployerType]
      } else {
        return NextResponse.json({ error: 'Invalid employer type' }, { status: 400 })
      }
    }

    let imageUrl: string | undefined
    if (image) {
      const bytes = await image.arrayBuffer()
      const buffer = new Uint8Array(bytes)

      try {
        // Ensure uploads directory exists
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
        await mkdir(uploadsDir, { recursive: true })

        // Generate unique filename
        const filename = `${Date.now()}-${image.name}`
        const filepath = path.join(uploadsDir, filename)
        await writeFile(filepath, buffer)
        imageUrl = `/uploads/${filename}`
      } catch (error) {
        console.error('File upload error:', error)
        return NextResponse.json(
          { error: 'Failed to upload image.' },
          { status: 500 },
        )
      }
    }

    const wasRejected = employerEntity.approvalStatus === 'rejected'

    const updatedEmployer = await prisma.employer.update({
      where: { id: employerEntity.id },
      data: {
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
    })

    if (wasRejected) {
      await prisma.notification.create({
        data: {
          title: 'Employer profile resubmitted',
          body: `Employer "${updatedEmployer.companyName}" updated their profile for re-review.`,
          admin: true,
          employerId: updatedEmployer.id,
          actionUrl: `/admin/employers/${updatedEmployer.id}`,
        },
      })
    }

    return NextResponse.json({ employer: updatedEmployer, resubmitted: wasRejected })
  } catch (error) {
    console.error('Error updating employer profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
