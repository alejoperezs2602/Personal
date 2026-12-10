import { promises as fs } from "fs";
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
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "responses.json");

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (url && token) {
    return { url, token };
  }
  return null;
}

export function getStorageMode(): "cloud" | "local" {
  return getRedisConfig() ? "cloud" : "local";
}

async function readUpstash(): Promise<StoreData> {
  const { url, token } = getRedisConfig()!;

  const res = await fetch(`${url}/get/${STORE_KEY}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash read failed: ${res.status}`);
  }

  const json = (await res.json()) as { result?: string | null };
  if (!json.result) return { ...DEFAULT_STORE };

  try {
    const parsed = JSON.parse(json.result) as StoreData;
    return {
      responses: Array.isArray(parsed.responses) ? parsed.responses : [],
      visits: Array.isArray(parsed.visits) ? parsed.visits : [],
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

async function writeUpstash(data: StoreData): Promise<void> {
  const { url, token } = getRedisConfig()!;

  const res = await fetch(`${url}/set/${STORE_KEY}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(data)),
  });

  if (!res.ok) {
    throw new Error(`Upstash write failed: ${res.status}`);
  }
}

async function readLocalFile(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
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
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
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
