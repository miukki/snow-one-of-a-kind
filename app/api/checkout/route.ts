import { NextRequest, NextResponse } from "next/server";
import { generateKeyPairSigner } from "@solana/kit";
import { merchant, getMerchantWallet } from "@/lib/solana";
import { getItem } from "@/lib/items";
import { createOrder } from "@/lib/orders";
import { parseShipping } from "@/lib/shipping";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}) as Record<string, unknown>);
  const itemId = typeof body.item === "string" ? body.item : undefined;
  const item = getItem(itemId);

  const shipping = parseShipping(body.shipping);
  if (!shipping.ok) {
    return NextResponse.json({ error: shipping.error }, { status: 400 });
  }

  let recipient;
  try {
    recipient = getMerchantWallet();
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server misconfigured" },
      { status: 500 }
    );
  }

  const referenceSigner = await generateKeyPairSigner();
  const reference = referenceSigner.address;

  const url = merchant.pay.encodeURL({
    recipient,
    amount: item.priceSol,
    reference,
    label: "SNOW — one of a kind",
    message: `${item.label} — devnet checkout`,
  });

  await createOrder({
    reference,
    itemId: item.id,
    label: item.label,
    amountSol: item.priceSol,
    createdAt: Date.now(),
    status: "pending",
    shipping: shipping.value,
  });

  return NextResponse.json({ reference, url: url.toString(), item });
}
