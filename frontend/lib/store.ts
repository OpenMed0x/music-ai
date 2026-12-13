import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/**
 * 本地文件存储：把自己写的 JSON 落在 .data/ 下。
 * 这是「无云服务」模式的数据层——单机可用、部署后随容器生命周期存续。
 * 写入走临时文件 + rename，避免半写；同进程内用串行队列防止并发覆盖。
 */
const DATA_DIR = process.env.ECHO_DATA_DIR || path.join(process.cwd(), ".data");

const queues = new Map<string, Promise<unknown>>();

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readStore<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, `${name}.json`), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeStore<T>(name: string, value: T): Promise<void> {
  await ensureDir();
  const target = path.join(DATA_DIR, `${name}.json`);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmp, target);
}

/** 串行化同一文件的读改写，避免并发丢更新 */
export function mutate<T, R>(
  name: string,
  fallback: T,
  fn: (current: T) => { next: T; result: R } | Promise<{ next: T; result: R }>,
): Promise<R> {
  const prev = queues.get(name) ?? Promise.resolve();
  const task = prev
    .catch(() => undefined)
    .then(async () => {
      const current = await readStore<T>(name, fallback);
      const { next, result } = await fn(current);
      await writeStore(name, next);
      return result;
    });
  queues.set(
    name,
    task.catch(() => undefined),
  );
  return task;
}

export const newId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${crypto.randomBytes(3).toString("hex")}`;

export const nowISO = () => new Date().toISOString();

/** 极简固定窗口限流，防刷帖；进程内有效 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const t = Date.now();
  const arr = (buckets.get(key) ?? []).filter((x) => t - x < windowMs);
  if (arr.length >= limit) {
    buckets.set(key, arr);
    return false;
  }
  arr.push(t);
  buckets.set(key, arr);
  return true;
}

export function clip(s: unknown, max: number): string {
  return typeof s === "string" ? s.trim().slice(0, max) : "";
}

/** 去掉控制字符，避免把不可见内容写进存储 */
export function sanitizeText(s: unknown, max: number): string {
  return clip(s, max).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
}
