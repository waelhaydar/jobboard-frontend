import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getEntityFromToken } from '../../../../../lib/auth';
import path from 'path';
import fs from 'fs/promises';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const ensureExtension = (fileName: string, mimeType: string) => {
  const existingExt = path.extname(fileName);
  if (existingExt) {
    return existingExt;
  }

  switch (mimeType) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'image/gif':
      return '.gif';
    default:
      return '';
  }
};

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.replace('Bearer ', '') : undefined;
    const cookieToken = request.cookies.get('token')?.value ?? cookies().get('token')?.value ?? undefined;
    const token = bearerToken || cookieToken;

    const entity = await getEntityFromToken(token);
    if (!entity || entity.type !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('image');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ message: 'No image uploaded' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ message: 'Unsupported file type' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: 'Image exceeds the 5MB limit' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'news');
    await fs.mkdir(uploadDir, { recursive: true });

    const extension = ensureExtension(file.name, file.type) || '.jpg';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`;
    const filePath = path.join(uploadDir, safeName);

    await fs.writeFile(filePath, buffer);

    const url = `/uploads/news/${safeName}`;
    return NextResponse.json({ url });
  } catch (error) {
    console.error('Error uploading news image:', error);
    return NextResponse.json({ message: 'Failed to upload image' }, { status: 500 });
  }
}
