// Stock photos from Unsplash (free licence). They are fetched when the site is built and served from our own domain.
// To use your own photo instead, put it in src/assets and change Photo.astro to import it.
export const photos = {
  farmhouse: { id: "1730404125478-bf9a060a065b", alt: "White two-storey house in open Irish countryside" },
  fire: { id: "1787293141290-bce37442d4af", alt: "House with its roof burnt away" },
  ceiling: { id: "1737739973200-61c2ae4d1272", alt: "Plaster fallen from a water-damaged ceiling" },
  flood: { id: "1657069345471-c54f2432b79c", alt: "Car stranded in floodwater beside houses" },
  slates: { id: "1658798105979-b6f06529fbd0", alt: "Old roof with lifted and broken shingles" },
  window: { id: "1533053157386-fec89c75d8a7", alt: "Brick wall with a smashed window" },
  crack: { id: "1606362811767-c96ff375b3d9", alt: "Large crack running down a stone wall" },
  street: { id: "1784022163355-02dc0dd2f60a", alt: "Row of colourful shops on an Irish street" },
  cottage: { id: "1700419594924-f076859e8a33", alt: "White house with a blue front door" },
  townhouse: { id: "1700419595503-7038cc283d32", alt: "Terraced house with white sash windows" },
  papers: { id: "1775163024488-e88e4a71179f", alt: "Two people going through documents at a table" },
  valley: { id: "1695051452554-b261ec028c97", alt: "Green valley in the Wicklow Mountains" },
} as const;

export type PhotoName = keyof typeof photos;
export const photoNames = Object.keys(photos) as [PhotoName, ...PhotoName[]];
