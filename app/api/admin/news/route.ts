import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prismaClient';
import { NewsPosition } from '@prisma/client';
import { authMiddleware } from '../../../../lib/authMiddleware';
export const dynamic = 'force-dynamic'
type ExtendedNewsPosition = (typeof NewsPosition)[keyof typeof NewsPosition] | 'PAID_AD'

const supportsPaidAdPosition = (Object.values(NewsPosition) as string[]).includes('PAID_AD')

class PaidAdUnsupportedError extends Error {
  constructor() {
    super('PAID_AD_UNSUPPORTED')
    this.name = 'PaidAdUnsupportedError'
  }
}

const parseDisplayPosition = (value: unknown): ExtendedNewsPosition => {
  if (value === 'PAID_AD') {
    if (supportsPaidAdPosition) {
      return 'PAID_AD'
    }
    throw new PaidAdUnsupportedError()
  }
  if (typeof value === 'string' && Object.values(NewsPosition).includes(value as NewsPosition)) {
    return value as NewsPosition
  }
  return NewsPosition.BANNER
}

const handleUnsupportedPaidAd = () =>
  NextResponse.json(
    {
      message:
        'Paid ads are not enabled yet. Run the latest Prisma migration to add the PAID_AD news position, then try again.',
    },
    { status: 400 },
  )

export async function POST(req: NextRequest) {
  try {
    const authResult = await authMiddleware(req as any);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    if (authResult.type !== 'admin' || !authResult.admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, content, priority, category, expiresAt, targetAudience, displayPosition, imageUrl, active } = body;

    if (!title || !content) {
      return NextResponse.json({ message: 'Title and content are required' }, { status: 400 });
    }

    let parsedPosition: ExtendedNewsPosition
    try {
      parsedPosition = parseDisplayPosition(displayPosition)
    } catch (error) {
      if (error instanceof PaidAdUnsupportedError) {
        return handleUnsupportedPaidAd()
      }
      throw error
    }

    const newsItem = await prisma.newsItem.create({
      data: {
        title,
        content,
        priority: (priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
        category: category || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        targetAudience: (targetAudience as 'ALL' | 'CANDIDATES' | 'EMPLOYERS') || 'ALL',
        displayPosition: parsedPosition as any,
        imageUrl: imageUrl || null,
        active,
      },
    });

    return NextResponse.json({ message: 'News item created successfully' });
  } catch (error) {
    console.error('Error creating news item:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const authResult = await authMiddleware(req as any);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    if (authResult.type !== 'admin' || !authResult.admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const newsItems = await prisma.newsItem.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(newsItems);
  } catch (error) {
    console.error('Error fetching news items:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authResult = await authMiddleware(req as any);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    if (authResult.type !== 'admin' || !authResult.admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const {
      id,
      title,
      content,
      priority,
      category,
      expiresAt,
      targetAudience,
      displayPosition,
      imageUrl,
      active
    } = await req.json();

    if (!id || !title || !content) {
      return NextResponse.json({ message: 'ID, title, and content are required' }, { status: 400 });
    }

    let parsedPosition: ExtendedNewsPosition
    try {
      parsedPosition = parseDisplayPosition(displayPosition)
    } catch (error) {
      if (error instanceof PaidAdUnsupportedError) {
        return handleUnsupportedPaidAd()
      }
      throw error
    }

    const updatedNewsItem = await prisma.newsItem.update({
      where: { id: parseInt(id) },
      data: {
        title,
        content,
        priority: (priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
        category: category || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        targetAudience: (targetAudience as 'ALL' | 'CANDIDATES' | 'EMPLOYERS') || 'ALL',
        displayPosition: parsedPosition as any,
        imageUrl: imageUrl || null,
        active,
      },
    });
    return NextResponse.json({ message: 'News item updated successfully' });
  } catch (error) {
    console.error('Error updating news item:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authResult = await authMiddleware(req as any);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    if (authResult.type !== 'admin' || !authResult.admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: 'ID is required' }, { status: 400 });
    }

    await prisma.newsItem.delete({
      where: { id: parseInt(id) },
    });
    return NextResponse.json({ message: 'News item deleted successfully' });
  } catch (error) {
    console.error('Error deleting news item:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
