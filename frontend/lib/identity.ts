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

/**
 * 手工铸造访客标识与 Set-Cookie 头。
 * 流式接口（SSE）返回的是自建 Response，cookie 得自己挂到响应头上，
 * 不能依赖 cookies().set() 的隐式写回。
 */
export function mintGuestCookie(): { id: string; header: string } {
  const id = crypto.randomBytes(9).toString("hex");
  const header = `${COOKIE}=${id}; Path=/; Max-Age=${60 * 60 * 24 * 365}; HttpOnly; SameSite=Lax`;
  return { id, header };
}
