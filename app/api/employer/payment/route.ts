import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '../../../../lib/prismaClient';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session || session.user?.role !== 'employer') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { packageType, phoenixFlames, amount, currency = 'USD' } = await request.json();

    if (!packageType || !phoenixFlames || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get employer
    const employer = await prisma.employer.findUnique({
      where: { email: session.user.email! }
    });

    if (!employer) {
      return NextResponse.json(
        { error: 'Employer not found' },
        { status: 404 }
      );
    }

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        employerId: employer.id,
        packageType,
        phoenixFlames: parseInt(phoenixFlames),
        amount: parseFloat(amount),
        currency,
        status: 'completed' // Assuming payment was successful from frontend
      }
    });

    // Update employer's phoenix flames
    await prisma.employer.update({
      where: { id: employer.id },
      data: {
        phoenixFlames: {
          increment: parseInt(phoenixFlames)
        }
      }
    });

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      newFlamesCount: employer.phoenixFlames + parseInt(phoenixFlames)
    });

  } catch (error) {
    console.error('Error recording payment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
