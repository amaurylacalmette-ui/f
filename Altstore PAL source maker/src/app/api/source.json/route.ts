import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { headers } from 'next/headers';

export async function GET() {
  try {
    const sourceConfig = await db.sourceConfig.findFirst();
    const apps = await db.app.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const defaultSource = {
      name: 'My AltStore Source',
      identifier: 'com.example.altstore.source',
      subtitle: 'A custom AltStore PAL source',
      description: '',
      website: '',
      iconURL: '',
      tintColor: '#007AFF',
      customBaseURL: '',
    };

    const source = sourceConfig || defaultSource;

    // Use custom base URL if configured, otherwise detect from request
    let baseUrl = '';
    if (source.customBaseURL) {
      // User explicitly set their public URL (e.g. https://mysource.com)
      baseUrl = source.customBaseURL.replace(/\/+$/, '');
    } else {
      const headersList = await headers();
      const host = headersList.get('host') || '';
      const forwardedProto = headersList.get('x-forwarded-proto');
      // AltStore requires HTTPS — always prefer https unless explicitly forwarded as http
      const protocol = forwardedProto === 'http' ? 'http' : 'https';
      baseUrl = host ? `${protocol}://${host}` : '';
    }

    const altStoreApps = apps.map((app) => {
      const screenshots = JSON.parse(app.screenshotUrls || '[]');
      const permissions = JSON.parse(app.permissions || '[]');

      const appResponse: Record<string, unknown> = {
        name: app.name,
        bundleIdentifier: app.bundleIdentifier,
        developerName: app.developerName,
        subtitle: app.subtitle,
        description: app.description,
        localizedDescription: app.description,
        version: app.version,
        versionDate: app.updatedAt.toISOString().split('T')[0],
        versionDescription: '',
        downloadURL: app.ipaFileName
          ? `${baseUrl}/api/download/ipa/${app.id}`
          : app.sourceUrl || '',
        size: app.ipaFileSize || app.size,
        iconURL: app.iconUrl || (app.iconFileName ? `${baseUrl}/uploads/icons/${app.iconFileName}` : ''),
        screenshotURLs: screenshots.length > 0
          ? screenshots
          : JSON.parse(app.screenshotFileNames || '[]').map((f: string) => `${baseUrl}/uploads/screenshots/${f}`),
        tintColor: app.tintColor,
        featured: app.featured,
        beta: app.beta,
        category: app.category || undefined,
        permissions: permissions.length > 0 ? permissions : undefined,
      };

      if (app.sourceUrl) {
        appResponse.sourceURL = app.sourceUrl;
      }
      if (app.githubUrl) {
        appResponse.githubURL = app.githubUrl;
      }

      return appResponse;
    });

    const sourceResponse = {
      name: source.name,
      identifier: source.identifier,
      subtitle: source.subtitle,
      description: source.description,
      website: source.website,
      iconURL: source.iconUrl || (baseUrl ? `${baseUrl}/logo.svg` : ''),
      tintColor: source.tintColor,
      apps: altStoreApps,
      news: [],
    };

    return NextResponse.json(sourceResponse, {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Error generating source.json:', error);
    return NextResponse.json(
      { error: 'Failed to generate source' },
      { status: 500 }
    );
  }
}