import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { isAuthed, isAdminConfigured } from "@/lib/admin-auth";
import { isAdminAccessAllowed } from "@/lib/admin-access";
import { listOrders, type Order } from "@/lib/orders";

export const dynamic = "force-dynamic";

function formatDate(ts: number) {
  return new Date(ts).toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

function ShippingBlock({ order }: { order: Order }) {
  const s = order.shipping;
  return (
    <address className="not-italic text-sm leading-6 text-white/80">
      <span className="font-medium text-white">{s.name}</span>
      <br />
      {s.line1}
      {s.line2 && (
        <>
          <br />
          {s.line2}
        </>
      )}
      <br />
      {s.city}
      {s.region ? `, ${s.region}` : ""} {s.postcode}
      <br />
      {s.country}
      <br />
      <a
        href={`mailto:${s.email}`}
        className="text-white/50 underline underline-offset-4"
      >
        {s.email}
      </a>
    </address>
  );
}

function LoginForm({ error }: { error: boolean }) {
  return (
    <div className="flex flex-1 items-center justify-center bg-[#0b0d10] px-4 py-16">
      <form
        action="/api/admin/login"
        method="POST"
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111418] p-8"
      >
        <h1 className="text-lg font-semibold text-white">Admin sign in</h1>
        <p className="mt-1 text-sm text-white/50">SNOW order review</p>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Admin password"
          required
          className="mt-6 w-full rounded-lg border border-white/10 bg-[#0b0d10] px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/30"
        />
        {error && (
          <p className="mt-3 text-sm text-red-400">Incorrect password.</p>
        )}
        <button
          type="submit"
          className="mt-4 w-full rounded-lg bg-white px-3 py-2 text-sm font-medium text-black hover:bg-white/90"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  // Re-checked here, independently of proxy.ts, so the page is never
  // reachable even if the proxy layer is bypassed or misconfigured.
  if (!isAdminAccessAllowed((await headers()).get("host"))) {
    notFound();
  }

  if (!isAdminConfigured()) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#0b0d10] px-4 py-16">
        <div className="max-w-md rounded-2xl border border-amber-500/30 bg-[#111418] p-8 text-sm leading-6 text-white/70">
          <h1 className="mb-2 text-lg font-semibold text-white">
            Admin not configured
          </h1>
          Set <code className="text-amber-300">ADMIN_PASSWORD</code> in{" "}
          <code className="text-amber-300">.env.local</code> and restart the dev
          server to enable order review.
        </div>
      </div>
    );
  }

  if (!(await isAuthed())) {
    return <LoginForm error={params.error === "1"} />;
  }

  const orders = await listOrders();
  const paid = orders.filter((o) => o.status === "confirmed");

  return (
    <div className="min-h-full flex-1 bg-[#0b0d10] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">
            SNOW · admin
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Orders</h1>
          <p className="mt-1 text-sm text-white/50">
            {paid.length} paid · {orders.length - paid.length} awaiting payment
          </p>
        </header>

        {orders.length === 0 && (
          <p className="rounded-xl border border-white/10 bg-[#111418] p-8 text-center text-sm text-white/50">
            No orders yet.
          </p>
        )}

        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.reference}
              className="rounded-xl border border-white/10 bg-[#111418] p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-semibold text-white">
                      {order.label}
                    </h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        order.status === "confirmed"
                          ? "bg-emerald-400/10 text-emerald-300"
                          : "bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {order.status === "confirmed" ? "Paid" : "Awaiting payment"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-white/50">
                    {order.amountSol} SOL · created {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right text-xs text-white/40">
                  <p className="break-all">ref: {order.reference}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-6 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-xs uppercase tracking-wider text-white/40">
                    Ship to
                  </h3>
                  <ShippingBlock order={order} />
                </div>

                <div>
                  <h3 className="mb-2 text-xs uppercase tracking-wider text-white/40">
                    Payment
                  </h3>
                  {order.status === "confirmed" ? (
                    <div className="space-y-2 text-sm text-white/80">
                      <p>
                        <span className="text-white/40">Paid by </span>
                        <br />
                        <span className="break-all font-mono text-xs">
                          {order.payer ?? "unknown"}
                        </span>
                      </p>
                      {order.confirmedAt && (
                        <p className="text-white/50">
                          Confirmed {formatDate(order.confirmedAt)}
                        </p>
                      )}
                      {order.signature && (
                        <a
                          href={`https://explorer.solana.com/tx/${order.signature}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-xs text-white/50 underline underline-offset-4 hover:text-white/80"
                        >
                          View transaction
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-white/40">
                      Not paid yet — do not ship.
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
