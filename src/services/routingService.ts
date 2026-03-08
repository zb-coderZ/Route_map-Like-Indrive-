interface Coordinates {
  lat: number;
  lng: number;
}

export async function getRouteWaypoints(locations: Coordinates[]): Promise<Coordinates[]> {
  if (locations.length < 2) return [];

  try {
    // Construct coordinates string for OSRM API
    const coordinatesStr = locations
      .map(loc => `${loc.lng},${loc.lat}`)
      .join(';');

    // Call OSRM API
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordinatesStr}?overview=full&geometries=geojson`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch route');
    }

    const data = await response.json();
    
    // Extract coordinates from the response
    if (data.routes?.[0]?.geometry?.coordinates) {
      // OSRM returns coordinates as [lng, lat], we need to convert to [lat, lng]
      return data.routes[0].geometry.coordinates.map((coord: [number, number]) => ({
        lat: coord[1],
        lng: coord[0]
      }));
    }

    return [];
  } catch (error) {
    console.error('Error fetching route:', error);
    return [];
  }
}