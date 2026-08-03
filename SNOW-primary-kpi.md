# SNOW — Primary Key Performance Indicator

**Real jewellery × non-fungible tokens on Solana**
Melbourne, Australia · Six-month project duration

---

## Primary KPI

**Completed orders paid on Solana and fulfilled in physical gold.**

One order counts only when all four of the following are true:

1. Payment settled on Solana mainnet, verifiable by transaction signature
2. Physical piece cast in lemon gold and delivered to the buyer
3. Matching token minted and transferred to the buyer's wallet
4. Piece and token resolve against each other in the public verifier

This is deliberately the hardest metric available to the project. Wallet
connections, page views and mint counts can all be produced without anyone
parting with money or receiving anything. A completed order cannot — it requires
the payment rail, the casting pipeline and the token pairing to all work at
once, and it requires a real person to have wanted the object.

### Target

| Outcome | Threshold |
| --- | --- |
| **Success** | **5 completed orders by month 6** |
| Partial | 2–4 completed orders — the pipeline works, demand needs more time |
| Failure | 0–1 completed orders |

Five is the full first run described in the concept. It is intentionally a small
number: this is a made-to-order craft product with a multi-week casting cycle,
not a mint. Five completed orders proves the loop closes end to end and gives
real per-unit costs and lead times for the sixth.

---

## Supporting metrics

These are tracked to diagnose *why* the primary KPI moved, not to substitute for
it.

| Metric | Target by month 6 | What it tells us |
| --- | --- | --- |
| Payment success rate | ≥ 95% of attempted checkouts settle without error | Whether the Solana payment flow is production-grade |
| Median settlement-to-verified time | Under 60 seconds | Whether verification is fast enough for point-of-sale use |
| Verifier lookups | 100+ unique lookups | Whether on-chain provenance is actually used, not just built |
| Production cycle time | Documented per piece, under 6 weeks | Whether made-to-order is viable at scale |
| Made-to-order enquiries | 15+ | Forward demand beyond the first run |

---

## How it is measured

Every figure in the primary KPI is derived from Solana mainnet, not from an
internal database. Each order carries a unique on-chain reference key, so any
third party — including the grant committee — can independently confirm the
count of settled payments and minted tokens at any time.

Fulfilment of the physical piece is evidenced separately by shipping records and
delivery photographs, since that half cannot be proven on-chain.
