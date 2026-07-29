import type { APIRoute } from "astro";
import satori from "satori";
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getPublishedJourneys } from "../../lib/journeys";

export async function getStaticPaths() {
  const journeys = await getPublishedJourneys();
  return journeys.map((j) => ({
    params: { slug: j.data.slug },
    props: { journey: j.data },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { journey } = props as {
    journey: {
      question: string;
      title: string;
      accent: string;
    };
  };

  const font = readFileSync(join(process.cwd(), "public/fonts/og-serif.ttf"));

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#12100E",
          color: "#E4DCCB",
          padding: "64px",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                fontSize: 28,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#8A8377",
              },
              children: "Idea Atlas",
            },
          },
          {
            type: "div",
            props: {
              style: {
                fontSize: 52,
                lineHeight: 1.2,
                maxWidth: 980,
              },
              children: journey.question,
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
                fontSize: 22,
                color: journey.accent || "#9C3B22",
              },
              children: [
                { type: "span", props: { children: journey.title } },
                { type: "span", props: { children: "atlas.cubexic.com" } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Georgia", data: font, weight: 400, style: "normal" }],
    },
  );

  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000",
    },
  });
};
