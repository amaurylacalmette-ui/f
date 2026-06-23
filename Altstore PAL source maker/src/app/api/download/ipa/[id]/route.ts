import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { existsSync, createReadStream } from 'fs';
import { join } from 'path';
import { stat } from 'fs/promises';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const app = await db.app.findUnique({ where: { id } });

    if (!app || !app.ipaFileName) {
      return NextResponse.json({ error: 'IPA not found' }, { status: 404 });
    }

    const filePath = join(process.cwd(), 'public', 'uploads', 'ipas', app.ipaFileName);

    if (!existsSync(filePath)) {
      return NextResponse.json({ error: 'File not found on disk' }, { status: 404 });
    }

    const fileStat = await stat(filePath);

    const stream = createReadStream(filePath);
    const readableStream = new ReadableStream({
      start(controller) {
        stream.on('data', (chunk: Buffer) => controller.enqueue(new Uint8Array(chunk)));
        stream.on('end', () => controller.close());
        stream.on('error', (err) => controller.error(err));
      },
    });

    return new NextResponse(readableStream, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${app.ipaFileName}"`,
        'Content-Length': fileStat.size.toString(),
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('Error downloading IPA:', error);
    return NextResponse.json({ error: 'Download failed' }, { status: 500 });
  }
}