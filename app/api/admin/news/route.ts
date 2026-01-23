import { NextRequest, NextResponse } from 'next/server';
import { newsStorage } from '../../../../lib/jsonStorage';
import { authMiddleware } from '../../../../lib/authMiddleware';
export const dynamic = 'force-dynamic'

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

    const newsItem = await newsStorage.create({
      title,
      content,
      priority: (priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
      category: category || null,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      targetAudience: (targetAudience as 'ALL' | 'CANDIDATES' | 'EMPLOYERS') || 'ALL',
      displayPosition: displayPosition || 'BANNER',
      imageUrl: imageUrl || null,
      active: active ?? true,
      createdAt: new Date().toISOString(),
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

    const newsItems = await newsStorage.findAll();
    const sortedNews = newsItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json(sortedNews);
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

    const existingNews = await newsStorage.findById(id);
    if (!existingNews) {
      return NextResponse.json({ message: 'News item not found' }, { status: 404 });
    }

    const updatedNewsItem = {
      ...existingNews,
      title,
      content,
      priority: (priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
      category: category || null,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      targetAudience: (targetAudience as 'ALL' | 'CANDIDATES' | 'EMPLOYERS') || 'ALL',
      displayPosition: displayPosition || 'BANNER',
      imageUrl: imageUrl || null,
      active,
    };
    
    await newsStorage.update(id, updatedNewsItem);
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

    const success = await newsStorage.delete(id);
    if (!success) {
      return NextResponse.json({ message: 'News item not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'News item deleted successfully' });
  } catch (error) {
    console.error('Error deleting news item:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
