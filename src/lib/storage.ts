import { promises as fs } from "fs";
import os from "os";
import path from "path";

export interface DateResponseRecord {
  id: string;
  createdAt: string;
  seen: boolean;
  planId: string;
  planTitle: string;
  planCity: string;
  planDateLabel: string;
  planTimeLabel: string;
  spiceLevelId: "romantico" | "coqueto" | "atrevido";
  spiceLevelLabel: string;
  selectedTemptations: string[];
  customSecretWish: string;
  guestSignature: string;
}

export interface VisitEvent {
  timestamp: string;
  stage: "opened_envelope" | "viewing_plans";
}

export interface StoreData {
  responses: DateResponseRecord[];
  visits: VisitEvent[];
}

const DEFAULT_STORE: StoreData = {
  responses: [],
  visits: [],
};

const STORE_KEY = "propuesta_cita_store_v1";

function getLocalFilePath(): string {
  // En Vercel el directorio del proyecto (/var/task) es solo lectura; /tmp sí permite escritura temporal
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "propuesta-cita-responses.json");
  }
  return path.join(process.cwd(), "data", "responses.json");
}

function getRedisConfig(): { url: string; token: string } | null {
  const directPairs: Array<[string | undefined, string | undefined]> = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];

  for (const [url, token] of directPairs) {
    if (url && token) {
      return { url: url.replace(/\/+$/, ""), token };
    }
  }

  // También detectar prefijos personalizados creados en Vercel Storage (ej. CITA_KV_REST_API_URL)
  const envKeys = Object.keys(process.env);
  for (const key of envKeys) {
    if (key.endsWith("_KV_REST_API_URL")) {
      const prefix = key.slice(0, -"_KV_REST_API_URL".length);
      const url = process.env[key];
      const token = process.env[`${prefix}_KV_REST_API_TOKEN`];
      if (url && token) return { url: url.replace(/\/+$/, ""), token };
    }
    if (key.endsWith("_REDIS_REST_URL")) {
      const prefix = key.slice(0, -"_REDIS_REST_URL".length);
      const url = process.env[key];
      const token = process.env[`${prefix}_REDIS_REST_TOKEN`];
      if (url && token) return { url: url.replace(/\/+$/, ""), token };
    }
  }

  return null;
}

export function getStorageMode(): "cloud" | "local" {
  return getRedisConfig() ? "cloud" : "local";
}

async function runUpstashCommand<T = unknown>(
  command: string[]
): Promise<{ result?: T; error?: string }> {
  const config = getRedisConfig();
  if (!config) {
    throw new Error("Upstash Redis config missing");
  }

  const res = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Upstash command failed (${res.status}): ${errText}`);
  }

  return (await res.json()) as { result?: T; error?: string };
}

async function readUpstash(): Promise<StoreData> {
  const json = await runUpstashCommand<string | null>(["GET", STORE_KEY]);
  if (!json.result) return { ...DEFAULT_STORE };

  try {
    const parsed =
      typeof json.result === "string"
        ? (JSON.parse(json.result) as StoreData)
        : (json.result as unknown as StoreData);
    return {
      responses: Array.isArray(parsed.responses) ? parsed.responses : [],
      visits: Array.isArray(parsed.visits) ? parsed.visits : [],
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

async function writeUpstash(data: StoreData): Promise<void> {
  const json = await runUpstashCommand<string>([
    "SET",
    STORE_KEY,
    JSON.stringify(data),
  ]);
  if (json.error) {
    throw new Error(`Upstash SET error: ${json.error}`);
  }
}

async function readLocalFile(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(getLocalFilePath(), "utf-8");
    const parsed = JSON.parse(raw) as StoreData;
    return {
      responses: Array.isArray(parsed.responses) ? parsed.responses : [],
      visits: Array.isArray(parsed.visits) ? parsed.visits : [],
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

async function writeLocalFile(data: StoreData): Promise<void> {
  const targetFile = getLocalFilePath();
  await fs.mkdir(path.dirname(targetFile), { recursive: true });
  await fs.writeFile(targetFile, JSON.stringify(data, null, 2), "utf-8");
}

export async function getStore(): Promise<StoreData> {
  if (getRedisConfig()) {
    return readUpstash();
  }
  return readLocalFile();
}

export async function saveStore(data: StoreData): Promise<void> {
  if (getRedisConfig()) {
    await writeUpstash(data);
    return;
  }
  await writeLocalFile(data);
}

export async function addResponse(
  record: Omit<DateResponseRecord, "id" | "createdAt" | "seen">
): Promise<DateResponseRecord> {
  const store = await getStore();
  const newRecord: DateResponseRecord = {
    ...record,
    id: `cita-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    seen: false,
  };
  store.responses.unshift(newRecord);
  await saveStore(store);
  return newRecord;
}

export async function recordVisit(stage: VisitEvent["stage"]): Promise<void> {
  const store = await getStore();
  store.visits.unshift({
    timestamp: new Date().toISOString(),
    stage,
  });
  store.visits = store.visits.slice(0, 30);
  await saveStore(store);
}

export async function markResponseSeen(id: string): Promise<boolean> {
  const store = await getStore();
  const target = store.responses.find((r) => r.id === id);
  if (!target) return false;
  target.seen = true;
  await saveStore(store);
  return true;
}

export async function deleteResponse(id: string): Promise<boolean> {
  const store = await getStore();
  const prevLen = store.responses.length;
  store.responses = store.responses.filter((r) => r.id !== id);
  if (store.responses.length === prevLen) return false;
  await saveStore(store);
  return true;
}

export function getAdminPin(): string {
  return process.env.ADMIN_PIN || "1812";
}
