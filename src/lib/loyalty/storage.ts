import { emptyState, type LoyaltyState } from "./ledger";

/** Persistência do programa (localStorage, chave versionada), com fallback em memória. */

export const STORAGE_KEY = "prados:loyalty:v1";
export const COUNTER_SESSION_KEY = "prados:loyalty:counter";

export type Persistence = {
  read(): string | null;
  write(value: string): void;
  remove(): void;
  /** false quando o storage do navegador não está disponível (dados só nesta aba). */
  readonly available: boolean;
};

type StorageGetter = () => Storage;

/** Cria uma persistência sobre um Storage; qualquer erro cai para memória. */
export function createPersistence(
  getStorage: StorageGetter = () => window.localStorage,
  key: string = STORAGE_KEY,
): Persistence {
  let memory: string | null = null;
  let available = true;
  try {
    const storage = getStorage();
    const probe = `${key}:probe`;
    storage.setItem(probe, "1");
    storage.removeItem(probe);
  } catch {
    available = false;
  }
  const safe = <T>(fn: (storage: Storage) => T, fallback: T): T => {
    if (!available) return fallback;
    try {
      return fn(getStorage());
    } catch {
      available = false;
      return fallback;
    }
  };
  return {
    read: () => safe((s) => s.getItem(key), memory) ?? (available ? null : memory),
    write: (value) => {
      memory = value;
      safe((s) => s.setItem(key, value), undefined);
    },
    remove: () => {
      memory = null;
      safe((s) => s.removeItem(key), undefined);
    },
    get available() {
      return available;
    },
  };
}

/** Lê o estado salvo; qualquer problema (JSON ruim, versão antiga) volta ao estado vazio. */
export function parseState(raw: string | null): LoyaltyState {
  if (!raw) return emptyState();
  try {
    const data = JSON.parse(raw) as Partial<LoyaltyState>;
    if (data?.v !== 1 || !Array.isArray(data.entries)) return emptyState();
    return {
      v: 1,
      entries: data.entries,
      usedCodes: Array.isArray(data.usedCodes) ? data.usedCodes : [],
      vouchers: Array.isArray(data.vouchers) ? data.vouchers : [],
      validatedVouchers: Array.isArray(data.validatedVouchers) ? data.validatedVouchers : [],
    };
  } catch {
    return emptyState();
  }
}

/** Sessão do balcão (PIN) em sessionStorage, com fallback em memória. */
const sessionMemory = new Map<string, string>();
export const counterSession = {
  isOpen(): boolean {
    try {
      return window.sessionStorage.getItem(COUNTER_SESSION_KEY) === "1";
    } catch {
      return sessionMemory.get(COUNTER_SESSION_KEY) === "1";
    }
  },
  open(): void {
    sessionMemory.set(COUNTER_SESSION_KEY, "1");
    try {
      window.sessionStorage.setItem(COUNTER_SESSION_KEY, "1");
    } catch {
      /* fallback em memória já gravado */
    }
  },
  close(): void {
    sessionMemory.delete(COUNTER_SESSION_KEY);
    try {
      window.sessionStorage.removeItem(COUNTER_SESSION_KEY);
    } catch {
      /* nada a fazer */
    }
  },
};
