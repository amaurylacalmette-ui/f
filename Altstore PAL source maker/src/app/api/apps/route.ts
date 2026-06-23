import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const apps = await db.app.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(apps);
  } catch (error) {
    console.error('Error fetching apps:', error);
    return NextResponse.json({ error: 'Failed to fetch apps' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      bundleIdentifier,
      developerName,
      subtitle,
      description,
      version,
      buildVersion,
      size,
      iconUrl,
      iconFileName,
      screenshotUrls,
      screenshotFileNames,
      ipaFileName,
      ipaFileSize,
      sourceUrl,
      githubUrl,
      tintColor,
      featured,
      beta,
      category,
      permissions,
    } = body;

    if (!name || !bundleIdentifier) {
      return NextResponse.json(
        { error: 'Name and Bundle Identifier are required' },
        { status: 400 }
      );
    }

    // Check for duplicate bundle identifier
    const existing = await db.app.findUnique({
      where: { bundleIdentifier },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'An app with this bundle identifier already exists' },
        { status: 409 }
      );
    }

    const app = await db.app.create({
      data: {
        name,
        bundleIdentifier,
        developerName: developerName || '',
        subtitle: subtitle || '',
        description: description || '',
        version: version || '1.0.0',
        buildVersion: buildVersion || '1',
        size: size || 0,
        iconUrl: iconUrl || '',
        iconFileName: iconFileName || '',
        screenshotUrls: screenshotUrls ? JSON.stringify(screenshotUrls) : '[]',
        screenshotFileNames: screenshotFileNames ? JSON.stringify(screenshotFileNames) : '[]',
        ipaFileName: ipaFileName || '',
        ipaFileSize: ipaFileSize || 0,
        sourceUrl: sourceUrl || '',
        githubUrl: githubUrl || '',
        tintColor: tintColor || '#007AFF',
        featured: featured || false,
        beta: beta || false,
        category: category || '',
        permissions: permissions ? JSON.stringify(permissions) : '[]',
      },
    });

    return NextResponse.json(app, { status: 201 });
  } catch (error) {
    console.error('Error creating app:', error);
    return NextResponse.json({ error: 'Failed to create app' }, { status: 500 });
  }
}