// Stock photos from Unsplash (free licence). They are fetched when the site is built and served from our own domain.
// To use your own photo instead, put it in src/assets and change Photo.astro to import it.
export const photos = {
  farmhouse: { id: "1730404125478-bf9a060a065b", alt: "White two-storey house in open Irish countryside" },
  fire: { id: "1787293141290-bce37442d4af", alt: "House with its roof burnt away" },
  drip: { id: "1542858485-3a8d2adf6d4e", alt: "Water dripping from a leak" },
  flood: { id: "1657069345471-c54f2432b79c", alt: "Car stranded in floodwater beside houses" },
  tree: { id: "1645466996104-22f4b160331b", alt: "Large tree blown over in a garden" },
  window: { id: "1533053157386-fec89c75d8a7", alt: "Brick wall with a smashed window" },
  crack: { id: "1606362811767-c96ff375b3d9", alt: "Large crack running down a stone wall" },
  street: { id: "1784022163355-02dc0dd2f60a", alt: "Row of colourful shops on an Irish street" },
  cottage: { id: "1700419594924-f076859e8a33", alt: "White house with a blue front door" },
  townhouse: { id: "1700419595503-7038cc283d32", alt: "Terraced house with white sash windows" },
  papers: { id: "1775163024488-e88e4a71179f", alt: "Two people going through documents at a table" },
  valley: { id: "1695051452554-b261ec028c97", alt: "Green valley in the Wicklow Mountains" },
  roof: { id: "1743292831470-44c75f2b9701", alt: "Close view of a slate roof" },
  chimney: { id: "1538627966944-ef5ef71afd37", alt: "Smoke coming from a chimney" },
  laptop: { id: "1504270856906-58da8a7e7102", alt: "Hands typing on a laptop" },
  scaffolding: { id: "1593012672015-4fabc32c67aa", alt: "Unfinished house extension behind scaffolding" },
  plans: { id: "1603901622056-0a5bee231395", alt: "Building plans and a pencil" },
  terrace: { id: "1700419595003-cf7449b63408", alt: "Terrace of period houses in Dublin" },
} as const;

export type PhotoName = keyof typeof photos;
export const photoNames = Object.keys(photos) as [PhotoName, ...PhotoName[]];
