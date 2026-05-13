import { NextRequest } from "next/server";

type NominatimSearchResult = {
  display_name: string;
  lat: string;
  lon: string;
};

type NominatimReverseResult = {
  display_name?: string;
  lat?: string;
  lon?: string;
};

type GeocodeResult = {
  address: string;
  lat: number;
  lng: number;
  source: "search" | "pin" | "fallback";
};

const headers = {
  "Accept-Language": "en",
  "User-Agent": "VibeCheckPlaces/0.1 local MVP",
};

const knownPlaces: GeocodeResult[] = [
  {
    address: "Williamsburg, Brooklyn, NY",
    lat: 40.7081,
    lng: -73.9571,
    source: "search",
  },
  {
    address: "Berkeley, CA",
    lat: 37.8715,
    lng: -122.273,
    source: "search",
  },
  {
    address: "South Congress, Austin, TX",
    lat: 30.2502,
    lng: -97.749,
    source: "search",
  },
  {
    address: "Old Town, Alexandria, VA",
    lat: 38.8048,
    lng: -77.0469,
    source: "search",
  },
  {
    address: "Miami Beach, FL",
    lat: 25.7907,
    lng: -80.13,
    source: "search",
  },
  {
    address: "LAX Airport, Los Angeles, CA",
    lat: 33.9425,
    lng: -118.4081,
    source: "search",
  },
  {
    address: "Ann Arbor, MI",
    lat: 42.2808,
    lng: -83.743,
    source: "search",
  },
];

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get("q")?.trim();
  const lat = params.get("lat");
  const lng = params.get("lng");

  try {
    if (query) {
      return Response.json(await geocode(query));
    }

    if (lat && lng) {
      return Response.json(await reverseGeocode(lat, lng));
    }

    return Response.json(
      { error: "Send q for address search or lat/lng for reverse geocoding." },
      { status: 400 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "The geocoder got stage fright.";

    return Response.json({ error: message }, { status: 502 });
  }
}

async function geocode(query: string) {
  const coordinateQuery = parseCoordinateQuery(query);

  if (coordinateQuery) {
    return coordinateQuery;
  }

  const known = findKnownPlace(query);

  if (known) {
    return known;
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("q", query);

  const response = await fetchWithTimeout(url);

  if (!response.ok) {
    return fallbackPlace(query);
  }

  const results = (await response.json()) as NominatimSearchResult[];
  const result = results[0];

  if (!result) {
    return fallbackPlace(query);
  }

  return {
    address: result.display_name,
    lat: Number(result.lat),
    lng: Number(result.lon),
    source: "search" as const,
  };
}

async function reverseGeocode(lat: string, lng: string) {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", lat);
  url.searchParams.set("lon", lng);
  url.searchParams.set("zoom", "16");

  const response = await fetchWithTimeout(url);

  if (!response.ok) {
    return {
      address: `Dropped pin near ${Number(lat).toFixed(3)}, ${Number(lng).toFixed(3)}`,
      lat: Number(lat),
      lng: Number(lng),
      source: "pin" as const,
    };
  }

  const result = (await response.json()) as NominatimReverseResult;
  const numericLat = Number(result.lat ?? lat);
  const numericLng = Number(result.lon ?? lng);

  return {
    address:
      result.display_name ??
      `Dropped pin near ${numericLat.toFixed(3)}, ${numericLng.toFixed(3)}`,
    lat: numericLat,
    lng: numericLng,
    source: "pin" as const,
  };
}

async function fetchWithTimeout(url: URL) {
  const controller = new AbortController();
  const timeout = windowlessTimeout(() => controller.abort(), 4200);

  try {
    return await fetch(url, {
      headers,
      next: { revalidate: 86400 },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function parseCoordinateQuery(query: string): GeocodeResult | null {
  const match = query.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);

  if (!match) {
    return null;
  }

  const lat = Number(match[1]);
  const lng = Number(match[2]);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return null;
  }

  return {
    address: `Coordinates ${lat.toFixed(3)}, ${lng.toFixed(3)}`,
    lat,
    lng,
    source: "search",
  };
}

function findKnownPlace(query: string) {
  const normalized = normalize(query);

  return knownPlaces.find((place) =>
    normalize(place.address).includes(normalized),
  );
}

function fallbackPlace(query: string): GeocodeResult {
  const hash = hashText(query.toLowerCase());
  const lat = 25 + ((hash % 2400) / 100);
  const lng = -124 + (((hash >> 8) % 5700) / 100);

  return {
    address: `${query} (unverified, but still emotionally searchable)`,
    lat,
    lng,
    source: "fallback",
  };
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function hashText(value: string) {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return Math.abs(hash >>> 0);
}

function windowlessTimeout(callback: () => void, delay: number) {
  return setTimeout(callback, delay);
}
