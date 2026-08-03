import { NextRequest, NextResponse } from "next/server";
import { address } from "@solana/kit";
import { merchant, getMerchantWallet, getPayerAddress } from "@/lib/solana";
import { getOrder, markConfirmed } from "@/lib/orders";

export async function GET(request: NextRequest) {
  const referenceParam = request.nextUrl.searchParams.get("reference");
  if (!referenceParam) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  const order = await getOrder(referenceParam);
  if (!order) {
    return NextResponse.json({ error: "Unknown order" }, { status: 404 });
  }

  if (order.status === "confirmed") {
    return NextResponse.json({ status: "confirmed", signature: order.signature });
  }

  try {
    const reference = address(referenceParam);
    const recipient = getMerchantWallet();
    const found = await merchant.pay.findReference(reference);
    await merchant.pay.validateTransfer(found.signature, {
      recipient,
      amount: order.amountSol,
      reference,
    });
    const payer = await getPayerAddress(found.signature);
    await markConfirmed(referenceParam, found.signature, payer);
    return NextResponse.json({ status: "confirmed", signature: found.signature });
  } catch {
    return NextResponse.json({ status: "pending" });
  }
}
