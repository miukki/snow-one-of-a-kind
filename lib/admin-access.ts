/**
 * Gate for the /admin surface, which exposes customer names, emails and
 * postal addresses. Two conditions, both required.
 *
 * 1. Not a production build. This is the real boundary: it is decided by the
 *    server's own environment, so nothing a remote client sends can change it.
 *    A deployed build therefore has no admin surface at all.
 *
 * 2. Reached over a loopback hostname. This is hardening, NOT authentication —
 *    `Host` is client-supplied and can be forged. Its purpose is to stop casual
 *    access from other machines on your network, because `next dev` binds
 *    0.0.0.0 and advertises a LAN URL. The password remains the actual auth.
 */

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export function isLoopbackHost(host: string | null | undefined): boolean {
  if (!host) return false;
  // Strip port. IPv6 literals arrive bracketed, e.g. "[::1]:3000".
  const hostname = host.startsWith("[")
    ? host.slice(0, host.indexOf("]") + 1)
    : host.split(":")[0];
  return LOOPBACK_HOSTS.has(hostname.toLowerCase());
}

export function isAdminAccessAllowed(host: string | null | undefined): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return isLoopbackHost(host);
}
