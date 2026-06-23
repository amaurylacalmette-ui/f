import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const config = await db.sourceConfig.findFirst();
    if (!config) {
      // Return defaults
      return NextResponse.json({
        name: 'My AltStore Source',
        identifier: 'com.example.altstore.source',
        subtitle: 'A custom AltStore PAL source',
        description: '',
        website: '',
        iconUrl: '',
        tintColor: '#007AFF',
        customBaseURL: '',
        featuredAppId: null,
      });
    }
    return NextResponse.json(config);
  } catch (error) {
    console.error('Error fetching source config:', error);
    return NextResponse.json({ error: 'Failed to fetch config' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, identifier, subtitle, description, website, iconUrl, tintColor, customBaseURL, featuredAppId } = body;

    let config = await db.sourceConfig.findFirst();

    if (config) {
      config = await db.sourceConfig.update({
        where: { id: config.id },
        data: {
          name: name ?? config.name,
          identifier: identifier ?? config.identifier,
          subtitle: subtitle ?? config.subtitle,
          description: description ?? config.description,
          website: website ?? config.website,
          iconUrl: iconUrl ?? config.iconUrl,
          tintColor: tintColor ?? config.tintColor,
          customBaseURL: customBaseURL !== undefined ? customBaseURL : config.customBaseURL,
          ...(featuredAppId !== undefined && { featuredAppId: featuredAppId || null }),
        },
      });
    } else {
      config = await db.sourceConfig.create({
        data: {
          name: name || 'My AltStore Source',
          identifier: identifier || 'com.example.altstore.source',
          subtitle: subtitle || 'A custom AltStore PAL source',
          description: description || '',
          website: website || '',
          iconUrl: iconUrl || '',
          tintColor: tintColor || '#007AFF',
          customBaseURL: customBaseURL || '',
          ...(featuredAppId ? { featuredAppId } : {}),
        },
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error updating source config:', error);
    return NextResponse.json({ error: 'Failed to update config' }, { status: 500 });
  }
}