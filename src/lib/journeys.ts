import { getCollection, type CollectionEntry } from "astro:content";

export type JourneyEntry = CollectionEntry<"journeys">;

export async function getPublishedJourneys() {
  const all = await getCollection("journeys");
  return all
    .filter((j) => j.data.status === "published")
    .sort(
      (a, b) =>
        b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
    );
}

export async function getJourneyBySlug(slug: string) {
  const all = await getCollection("journeys");
  return all.find((j) => j.data.slug === slug);
}

export async function getRelatedJourneys(
  relatedSlugs: string[],
  published: JourneyEntry[],
) {
  const map = new Map(published.map((j) => [j.data.slug, j]));
  return relatedSlugs
    .map((s) => map.get(s))
    .filter((j): j is JourneyEntry => Boolean(j));
}

export const COLLECTION_LABELS: Record<string, string> = {
  history: "History",
  belief: "Belief",
  mind: "Mind",
  science: "Science",
  language: "Language",
  making: "Making",
};
