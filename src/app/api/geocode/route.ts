import { NextRequest, NextResponse } from 'next/server';

interface NominatimResult {
    lat: string;
    lon: string;
    display_name: string;
    address?: {
        country_code?: string;
        country?: string;
        state?: string;
        city?: string;
        town?: string;
        village?: string;
        road?: string;
        house_number?: string;
        postcode?: string;
        suburb?: string;
        county?: string;
    };
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const latlng = searchParams.get('latlng');

    // Check if either address or latlng is provided
    if (!address && !latlng) {
        return NextResponse.json({ error: 'Either address or latlng parameter is required' }, { status: 400 });
    }

    try {
        let apiUrl: string;
        const headers = {
            'User-Agent': 'Route-Map-App/1.0',
        };

        if (latlng) {
            // Reverse geocoding: coordinates to address using Nominatim (FREE)
            const [lat, lng] = latlng.split(',');
            apiUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
        } else {
            // Forward geocoding: address to coordinates using Nominatim (FREE)
            apiUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address!)}&addressdetails=1&limit=1`;
        }

        const response = await fetch(apiUrl, { headers });

        if (!response.ok) {
            throw new Error(`Nominatim API responded with status: ${response.status}`);
        }

        const data = await response.json();

        // Transform Nominatim response to match Google Maps format for compatibility
        if (latlng) {
            // Reverse geocoding result
            const result = data as NominatimResult;
            if (result && result.display_name) {
                return NextResponse.json({
                    status: 'OK',
                    results: [{
                        formatted_address: result.display_name,
                        geometry: {
                            location: {
                                lat: parseFloat(result.lat),
                                lng: parseFloat(result.lon),
                            },
                        },
                        address_components: formatAddressComponents(result.address),
                    }],
                });
            }
        } else {
            // Forward geocoding result
            const results = data as NominatimResult[];
            if (results && results.length > 0) {
                return NextResponse.json({
                    status: 'OK',
                    results: results.map((result) => ({
                        formatted_address: result.display_name,
                        geometry: {
                            location: {
                                lat: parseFloat(result.lat),
                                lng: parseFloat(result.lon),
                            },
                        },
                        address_components: formatAddressComponents(result.address),
                    })),
                });
            }
        }

        return NextResponse.json({
            status: 'ZERO_RESULTS',
            results: [],
        });

    } catch (error) {
        console.error('Nominatim Geocoding API error:', error);
        return NextResponse.json(
            { error: 'Failed to geocode' },
            { status: 500 }
        );
    }
}

// Helper function to format address components like Google Maps API
function formatAddressComponents(address?: NominatimResult['address']) {
    if (!address) return [];

    const components = [];

    if (address.house_number) {
        components.push({ long_name: address.house_number, short_name: address.house_number, types: ['street_number'] });
    }
    if (address.road) {
        components.push({ long_name: address.road, short_name: address.road, types: ['route'] });
    }
    if (address.suburb) {
        components.push({ long_name: address.suburb, short_name: address.suburb, types: ['sublocality', 'sublocality_level_1'] });
    }
    if (address.city || address.town || address.village) {
        const locality = address.city || address.town || address.village;
        components.push({ long_name: locality, short_name: locality, types: ['locality'] });
    }
    if (address.county) {
        components.push({ long_name: address.county, short_name: address.county, types: ['administrative_area_level_2'] });
    }
    if (address.state) {
        components.push({ long_name: address.state, short_name: address.state, types: ['administrative_area_level_1'] });
    }
    if (address.postcode) {
        components.push({ long_name: address.postcode, short_name: address.postcode, types: ['postal_code'] });
    }
    if (address.country) {
        components.push({
            long_name: address.country,
            short_name: address.country_code?.toUpperCase() || address.country,
            types: ['country'],
        });
    }

    return components;
}