import rss from "@astrojs/rss";
import { getPublishedJourneys } from "../lib/journeys";

export async function GET(context: { site?: URL }) {
  const journeys = await getPublishedJourneys();
  return rss({
    title: "Idea Atlas",
    description: "Six-minute illustrated journeys through curious connections.",
    site: context.site!,
    items: journeys.map((j) => ({
      title: j.data.question,
      description: j.data.dek,
      pubDate: j.data.publishedAt,
      link: `/j/${j.data.slug}/`,
    })),
  });
}
