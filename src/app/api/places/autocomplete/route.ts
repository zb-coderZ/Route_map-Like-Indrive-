import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const input = searchParams.get('input');
    const components = searchParams.get('components');

    if (!input) {
        return NextResponse.json({ error: 'Input parameter is required' }, { status: 400 });
    }

    try {
        // Build Nominatim (OpenStreetMap) API URL - FREE alternative to Google Places
        let apiUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(input)}&addressdetails=1&limit=5`;

        // Add country restriction if specified (format: country:XX)
        if (components) {
            const countryMatch = components.match(/country:([a-zA-Z]{2})/i);
            if (countryMatch) {
                apiUrl += `&countrycodes=${countryMatch[1].toLowerCase()}`;
            }
        }

        const response = await fetch(apiUrl, {
            headers: {
                'User-Agent': 'Route-Map-App/1.0',
            },
        });

        if (!response.ok) {
            throw new Error(`Nominatim API responded with status: ${response.status}`);
        }

        const data = await response.json();

        // Transform Nominatim response to match expected format
        const predictions = data.map((item: { display_name: string; place_id: number }) => ({
            description: item.display_name,
            place_id: item.place_id.toString(),
        }));

        return NextResponse.json({
            status: predictions.length > 0 ? 'OK' : 'ZERO_RESULTS',
            predictions,
        });

    } catch (error) {
        console.error('Nominatim Places API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch location suggestions' },
            { status: 500 }
        );
    }
}