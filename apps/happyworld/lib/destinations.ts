import { slugify } from './packages';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://happy-world-admin-backend-neon.vercel.app';

export type ApiDestination = { _id: string; name: string; description?: string };

export async function fetchDestinations(): Promise<ApiDestination[]> {
  try {
    const res = await fetch(`${API_BASE}/api/destinations`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const json = (await res.json()) as { success: boolean; data?: ApiDestination[] };
    return json.success && Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function findDestinationBySlug(slug: string): Promise<ApiDestination | undefined> {
  const destinations = await fetchDestinations();
  return destinations.find((d) => slugify(d.name) === slug);
}

export async function getAllDestinationSlugs(): Promise<string[]> {
  const destinations = await fetchDestinations();
  return destinations.map((d) => slugify(d.name));
}
