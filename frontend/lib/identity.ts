import { cookies } from "next/headers";
import crypto from "node:crypto";

const COOKIE = "echo_uid";

/** 读取访客标识；没有就下发一个，作为发帖与点赞的归属 */
export async function ensureGuestId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing && /^[a-z0-9]{8,40}$/i.test(existing)) return existing;
  const id = crypto.randomBytes(9).toString("hex");
  jar.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

export async function readGuestId(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(COOKIE)?.value ?? null;
}
