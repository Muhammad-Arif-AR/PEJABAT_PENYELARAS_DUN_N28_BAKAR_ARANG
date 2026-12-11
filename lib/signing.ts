// HMAC signing between the media worker and the web app: sign `${timestamp}.${body}`,
// reject anything older than 5 minutes so a captured request cannot be replayed later.
import { createHmac, timingSafeEqual } from "node:crypto";

export function sign(body: string, secret: string, timestamp = Math.floor(Date.now() / 1000)) {
  return { timestamp, signature: createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex") };
}

export function verify(body: string, secret: string, timestamp: string | null, signature: string | null, now = Date.now()): boolean {
  if (!timestamp || !signature || !/^\d+$/.test(timestamp) || !/^[0-9a-f]{64}$/.test(signature)) return false;
  if (Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const expected = Buffer.from(sign(body, secret, Number(timestamp)).signature, "hex");
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
