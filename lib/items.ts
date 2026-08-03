export interface SnowItem {
  id: string;
  label: string;
  description: string;
  priceSol: number;
}

export const ITEMS: Record<string, SnowItem> = {
  SNOW01: {
    id: "SNOW01",
    label: "SNOW01",
    description:
      "Lemon gold, cast from a real snowflake captured by high-magnification macro photography. Paired with a digital twin on Solana holding the original photograph and 3D model.",
    priceSol: 2,
  },
};

export const DEFAULT_ITEM_ID = "SNOW01";

export function getItem(id: string | null | undefined): SnowItem {
  if (id && id in ITEMS) return ITEMS[id];
  return ITEMS[DEFAULT_ITEM_ID];
}
