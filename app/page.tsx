"use client";

import { useEffect, useRef, useState } from "react";
import { createQR } from "@solana/pay";
import { DEFAULT_ITEM_ID, ITEMS, type SnowItem } from "@/lib/items";

interface CheckoutResponse {
  reference: string;
  url: string;
  item: SnowItem;
}

type Status = "pending" | "confirmed";

const FIELDS = [
  { name: "name", label: "Full name", required: true, autoComplete: "name" },
  { name: "email", label: "Email", required: true, autoComplete: "email", type: "email" },
  { name: "line1", label: "Address", required: true, autoComplete: "address-line1" },
  { name: "line2", label: "Address line 2", required: false, autoComplete: "address-line2" },
  { name: "city", label: "City", required: true, autoComplete: "address-level2" },
  { name: "region", label: "State / region", required: false, autoComplete: "address-level1" },
  { name: "postcode", label: "Postcode", required: true, autoComplete: "postal-code" },
  { name: "country", label: "Country", required: true, autoComplete: "country-name" },
] as const;

export default function Home() {
  const item = ITEMS[DEFAULT_ITEM_ID];
  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null);
  const [status, setStatus] = useState<Status>("pending");
  const [signature, setSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const shipping = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: DEFAULT_ITEM_ID, shipping }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start checkout");
      setCheckout(data as CheckoutResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!checkout || !qrRef.current) return;
    qrRef.current.innerHTML = "";
    const qr = createQR(checkout.url, 288, "transparent", "#0b0d10");
    qr.append(qrRef.current);
  }, [checkout]);

  useEffect(() => {
    if (!checkout || status === "confirmed") return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/verify?reference=${encodeURIComponent(checkout.reference)}`
        );
        const data = await res.json();
        if (data.status === "confirmed") {
          setStatus("confirmed");
          setSignature(data.signature);
        }
      } catch {
        // keep polling; a transient network error shouldn't stop the check
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [checkout, status]);

  return (
    <div className="flex flex-1 items-center justify-center bg-[#0b0d10] px-4 py-16 font-sans">
      <main className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111418] p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">
            SNOW · one of a kind
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">{item.label}</h1>
          <p className="mt-2 text-sm leading-6 text-white/60">
            {item.description}
          </p>
        </div>

        {!checkout ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-xs uppercase tracking-wider text-white/40">
              Delivery details
            </p>
            {FIELDS.map((field) => (
              <label key={field.name} className="block">
                <span className="text-xs text-white/50">
                  {field.label}
                  {!field.required && " (optional)"}
                </span>
                <input
                  name={field.name}
                  type={"type" in field ? field.type : "text"}
                  required={field.required}
                  autoComplete={field.autoComplete}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0b0d10] px-3 py-2 text-sm text-white outline-none focus:border-white/30"
                />
              </label>
            ))}

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-lg bg-white px-3 py-2.5 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50"
            >
              {submitting
                ? "Preparing…"
                : `Continue to payment — ${item.priceSol} SOL`}
            </button>
          </form>
        ) : (
          <>
            <div className="flex flex-col items-center gap-4 rounded-xl bg-[#0b0d10] p-6">
              <div
                ref={qrRef}
                className="flex h-[288px] w-[288px] items-center justify-center rounded-lg bg-[#f5f3ee]"
              />
              <div className="text-center">
                <p className="text-3xl font-semibold text-white">
                  {checkout.item.priceSol} SOL
                </p>
                <p className="text-xs text-white/40">Solana devnet</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-sm">
              {status === "pending" ? (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                  <span className="text-white/70">Waiting for payment…</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-white/70">Payment confirmed</span>
                </>
              )}
            </div>

            {status === "confirmed" && signature && (
              <a
                href={`https://explorer.solana.com/tx/${signature}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block text-center text-xs text-white/50 underline underline-offset-4 hover:text-white/80"
              >
                View transaction on Solana Explorer
              </a>
            )}

            {status === "pending" && (
              <p className="mt-4 break-all text-center text-[10px] text-white/30">
                ref: {checkout.reference}
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
