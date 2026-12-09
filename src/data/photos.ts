// Stock photos from Unsplash (free licence). The originals are in src/assets/photos/<name>.jpg, 3000px wide.
// "id" is the Unsplash photo they came from. To use your own photo, replace the file and update the alt text.
export const photos = {
  farmhouse: { id: "1730404125478-bf9a060a065b", alt: "White two-storey house in open Irish countryside" },
  fire: { id: "1761959166803-ed952543eeae", alt: "House with a fire-damaged roof" },
  drip: { id: "1542858485-3a8d2adf6d4e", alt: "Water dripping from a leak" },
  flood: { id: "1762624822556-921847c110d9", alt: "Street flooded between houses" },
  window: { id: "1533053157386-fec89c75d8a7", alt: "Brick wall with a smashed window" },
  crack: { id: "1606362811767-c96ff375b3d9", alt: "Large crack running down a stone wall" },
  street: { id: "1784022163355-02dc0dd2f60a", alt: "Row of colourful shops on an Irish street" },
  cottage: { id: "1700419594924-f076859e8a33", alt: "White house with a blue front door" },
  townhouse: { id: "1700419595503-7038cc283d32", alt: "Terraced house with white sash windows" },
  papers: { id: "1775163024488-e88e4a71179f", alt: "Two people going through documents at a table" },
  valley: { id: "1606646677475-fac8e6e4a98b", alt: "Green mountain valley with a stream" },
  roof: { id: "1669215526577-c25a8f063677", alt: "Terracotta tiled roof of a house" },
  chimney: { id: "1538627966944-ef5ef71afd37", alt: "Smoke coming from a chimney" },
  laptop: { id: "1504270856906-58da8a7e7102", alt: "Hands typing on a laptop" },
  scaffolding: { id: "1612935089040-89195ef54677", alt: "Period house behind scaffolding" },
  plans: { id: "1603901622056-0a5bee231395", alt: "Building plans and a pencil" },
  dublin: { id: "1556546611-93060a36327c", alt: "Row of brick terraced houses beside the water in Dublin" },
  thatched: { id: "1758076647059-98607471fc43", alt: "White thatched cottage among trees" },
  terrace: { id: "1700419595003-cf7449b63408", alt: "Terrace of period houses in Dublin" },
} as const;

export type PhotoName = keyof typeof photos;
export const photoNames = Object.keys(photos) as [PhotoName, ...PhotoName[]];
