import { randomBytes } from "crypto";

export interface Warning {
  id: string;
  userId: string;
  guildId: string;
  moderatorId: string;
  reason: string;
  timestamp: number;
}

// In-memory store: guildId -> userId -> Warning[]
const store = new Map<string, Map<string, Warning[]>>();

function getGuildStore(guildId: string): Map<string, Warning[]> {
  if (!store.has(guildId)) store.set(guildId, new Map());
  return store.get(guildId)!;
}

export function addWarning(data: Omit<Warning, "id">): Warning {
  const id = randomBytes(3).toString("hex").toUpperCase();
  const warning: Warning = { id, ...data };
  const guildStore = getGuildStore(data.guildId);
  const userWarns = guildStore.get(data.userId) ?? [];
  userWarns.push(warning);
  guildStore.set(data.userId, userWarns);
  return warning;
}

export function getWarnings(guildId: string, userId: string): Warning[] {
  return getGuildStore(guildId).get(userId) ?? [];
}

export function removeWarning(guildId: string, userId: string, warnId: string): Warning | null {
  const guildStore = getGuildStore(guildId);
  const userWarns = guildStore.get(userId) ?? [];
  const index = userWarns.findIndex((w) => w.id === warnId);
  if (index === -1) return null;
  const [removed] = userWarns.splice(index, 1);
  guildStore.set(userId, userWarns);
  return removed;
}
