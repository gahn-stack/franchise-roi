export interface GeoPoint {
  lat: number;
  lng: number;
}

export function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function filterByRadius<T extends GeoPoint>(
  center: GeoPoint,
  points: T[],
  radiusKm: number,
): T[] {
  return points.filter((p) => haversineDistance(center.lat, center.lng, p.lat, p.lng) <= radiusKm);
}

export function findNearest<T extends GeoPoint>(
  center: GeoPoint,
  points: T[],
): { point: T; distance: number } | null {
  if (points.length === 0) return null;
  let nearest = points[0];
  let minDist = haversineDistance(center.lat, center.lng, nearest.lat, nearest.lng);
  for (let i = 1; i < points.length; i++) {
    const dist = haversineDistance(center.lat, center.lng, points[i].lat, points[i].lng);
    if (dist < minDist) {
      nearest = points[i];
      minDist = dist;
    }
  }
  return { point: nearest, distance: Math.round(minDist) };
}
