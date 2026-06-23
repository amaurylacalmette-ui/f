import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const app = await db.app.findUnique({ where: { id } });

    if (!app) {
      return NextResponse.json({ error: 'App not found' }, { status: 404 });
    }

    return NextResponse.json(app);
  } catch (error) {
    console.error('Error fetching app:', error);
    return NextResponse.json({ error: 'Failed to fetch app' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.app.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'App not found' }, { status: 404 });
    }

    // Check bundle identifier uniqueness if it changed
    if (body.bundleIdentifier && body.bundleIdentifier !== existing.bundleIdentifier) {
      const duplicate = await db.app.findUnique({
        where: { bundleIdentifier: body.bundleIdentifier },
      });
      if (duplicate) {
        return NextResponse.json(
          { error: 'An app with this bundle identifier already exists' },
          { status: 409 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'name', 'bundleIdentifier', 'developerName', 'subtitle', 'description',
      'version', 'buildVersion', 'size', 'iconUrl', 'iconFileName',
      'ipaFileName', 'ipaFileSize', 'sourceUrl', 'githubUrl',
      'tintColor', 'featured', 'beta', 'category',
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (body.screenshotUrls !== undefined) {
      updateData.screenshotUrls = JSON.stringify(body.screenshotUrls);
    }
    if (body.screenshotFileNames !== undefined) {
      updateData.screenshotFileNames = JSON.stringify(body.screenshotFileNames);
    }
    if (body.permissions !== undefined) {
      updateData.permissions = JSON.stringify(body.permissions);
    }

    const app = await db.app.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(app);
  } catch (error) {
    console.error('Error updating app:', error);
    return NextResponse.json({ error: 'Failed to update app' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const app = await db.app.findUnique({ where: { id } });

    if (!app) {
      return NextResponse.json({ error: 'App not found' }, { status: 404 });
    }

    // Delete associated files
    if (app.iconFileName) {
      const iconPath = join(process.cwd(), 'public', 'uploads', 'icons', app.iconFileName);
      if (existsSync(iconPath)) unlinkSync(iconPath);
    }
    if (app.ipaFileName) {
      const ipaPath = join(process.cwd(), 'public', 'uploads', 'ipas', app.ipaFileName);
      if (existsSync(ipaPath)) unlinkSync(ipaPath);
    }
    const screenshotFileNames: string[] = JSON.parse(app.screenshotFileNames || '[]');
    for (const fileName of screenshotFileNames) {
      const screenshotPath = join(process.cwd(), 'public', 'uploads', 'screenshots', fileName);
      if (existsSync(screenshotPath)) unlinkSync(screenshotPath);
    }

    await db.app.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting app:', error);
    return NextResponse.json({ error: 'Failed to delete app' }, { status: 500 });
  }
}