import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function ContractPage({ params }: { params: { contractId: string } }) {
  // Contracts feature not implemented with JSON storage
  notFound()
}