import { createMerchantClient } from "@solana/pay";
import { address, type Address, type Signature } from "@solana/kit";

const rpcUrl = process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com";

export const merchant = createMerchantClient({ rpcUrl });

export function getMerchantWallet(): Address {
  const raw = process.env.MERCHANT_WALLET;
  if (!raw) {
    throw new Error(
      "MERCHANT_WALLET env var is not set. Add it to .env.local (see .env.example)."
    );
  }
  return address(raw);
}

/**
 * Reads the wallet that paid, from chain. The fee payer is the first signer
 * on the transaction message. Returns undefined rather than throwing: we
 * never want a failed lookup here to un-confirm an otherwise valid payment.
 */
export async function getPayerAddress(
  signature: Signature
): Promise<string | undefined> {
  try {
    const tx = await merchant.rpc
      .getTransaction(signature, {
        commitment: "confirmed",
        encoding: "jsonParsed",
        maxSupportedTransactionVersion: 0,
      })
      .send();

    const keys = tx?.transaction?.message?.accountKeys;
    return keys?.find((k) => k.signer)?.pubkey;
  } catch {
    return undefined;
  }
}
