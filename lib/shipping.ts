import type { ShippingDetails } from "./orders";

const REQUIRED: (keyof ShippingDetails)[] = [
  "name",
  "email",
  "line1",
  "city",
  "postcode",
  "country",
];

/**
 * Validates and trims shipping input. Returns an error string rather than
 * throwing so the checkout route can reject before a payment URL exists —
 * a paid order with no deliverable address is the one state we can't recover
 * from, since the buyer is gone by then.
 */
export function parseShipping(
  input: unknown
): { ok: true; value: ShippingDetails } | { ok: false; error: string } {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Shipping details are required" };
  }

  const raw = input as Record<string, unknown>;
  const value: Record<string, string> = {};

  for (const [key, field] of Object.entries(raw)) {
    if (typeof field === "string") value[key] = field.trim();
  }

  for (const field of REQUIRED) {
    if (!value[field]) {
      return { ok: false, error: `Missing required field: ${field}` };
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
    return { ok: false, error: "Enter a valid email address" };
  }

  return {
    ok: true,
    value: {
      name: value.name,
      email: value.email,
      line1: value.line1,
      line2: value.line2 || undefined,
      city: value.city,
      region: value.region || undefined,
      postcode: value.postcode,
      country: value.country,
    },
  };
}
