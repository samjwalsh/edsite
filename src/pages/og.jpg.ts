import type { APIRoute } from "astro";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";

// The picture shown when a link to the site is shared. It is drawn at build time from the site's own
// fonts and photo, so it stays in step with them. Change the headline here if the home page's changes.
const headline = "Take the stress out of insurance claims.";

const width = 1200;
const height = 630;
const topHeight = 350;

const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#fff" stroke="#0d4a80" stroke-width="2.4"><path d="M16 11.5 28 21 16 30 4 21z"/><path d="M16 6.8 28 16 16 25 4 16z"/><path d="M16 2 28 11 16 20 4 11z"/></g><path d="M16 5.8 22.8 11 16 16.2 9.2 11z" fill="#14609f"/></svg>`;

const font = (pkg: string, file: string) =>
  readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

export const GET: APIRoute = async () => {
  const [lora500, lora600, publicSans] = await Promise.all([
    font("lora", "lora-latin-500-normal.woff"),
    font("lora", "lora-latin-600-normal.woff"),
    font("public-sans", "public-sans-latin-600-normal.woff"),
  ]);

  const text = (style: Record<string, unknown>, children: string) => ({ type: "div", props: { style, children } });

  const tree = {
    type: "div",
    props: {
      style: {
        display: "flex",
        flexDirection: "column",
        width,
        height: topHeight,
        background: "#fff",
        color: "#0a2c4f",
      },
      children: [
        {
          type: "div",
          props: {
            style: { display: "flex", alignItems: "center", gap: 20, marginTop: 44, marginLeft: 64 },
            children: [
              {
                type: "img",
                props: {
                  width: 68,
                  height: 68,
                  src: `data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`,
                },
              },
              text({ fontFamily: "Lora", fontWeight: 600, fontSize: 56 }, "CMS"),
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: 11,
                    paddingLeft: 20,
                    borderLeft: "2px solid #8aa5c0",
                  },
                  children: [
                    text({ fontFamily: "Lora", fontWeight: 500, fontSize: 27 }, "Claim Management Services"),
                    text(
                      {
                        fontFamily: "Public Sans",
                        fontWeight: 600,
                        fontSize: 15,
                        letterSpacing: "0.26em",
                        color: "#14609f",
                      },
                      "LOSS ASSESSORS",
                    ),
                  ],
                },
              },
            ],
          },
        },
        text(
          {
            fontFamily: "Lora",
            fontWeight: 500,
            fontSize: 76,
            lineHeight: 1.1,
            width: 1000,
            marginTop: 40,
            marginLeft: 64,
          },
          headline,
        ),
      ],
    },
  };

  const svg = await satori(tree as never, {
    width,
    height: topHeight,
    fonts: [
      { name: "Lora", data: lora500, weight: 500, style: "normal" },
      { name: "Lora", data: lora600, weight: 600, style: "normal" },
      { name: "Public Sans", data: publicSans, weight: 600, style: "normal" },
    ],
  });

  const photo = await sharp(join(process.cwd(), "src/assets/photos/farmhouse.jpg"))
    .resize(width)
    .toBuffer()
    .then((full) =>
      // Keep the house in view: cut the strip from low down in the photo.
      sharp(full)
        .extract({ left: 0, top: 385, width, height: height - topHeight })
        .toBuffer(),
    );

  const image = await sharp({ create: { width, height, channels: 3, background: "#ffffff" } })
    .composite([
      { input: Buffer.from(svg), top: 0, left: 0 },
      { input: photo, top: topHeight, left: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/jpeg" } });
};
