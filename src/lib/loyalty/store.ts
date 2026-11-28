import { emptyState, type LoyaltyState } from "./ledger";
import { createPersistence, parseState, STORAGE_KEY, type Persistence } from "./storage";

/**
 * Store simples (sem biblioteca): guarda o estado, persiste a cada mudança e sincroniza entre abas pelo
 * evento "storage". Compatível com useSyncExternalStore (getState devolve sempre a mesma referência
 * até o estado mudar).
 */
export type LoyaltyStore = {
  getState(): LoyaltyState;
  update(fn: (state: LoyaltyState) => LoyaltyState): void;
  reset(): void;
  subscribe(listener: () => void): () => void;
  /** false = storage indisponível; os dados vivem só em memória nesta aba. */
  isPersistent(): boolean;
};

export function createLoyaltyStore(persistence: Persistence): LoyaltyStore {
  let state: LoyaltyState | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  const load = () => (state ??= parseState(persistence.read()));

  return {
    getState: load,
    update(fn) {
      state = fn(load());
      persistence.write(JSON.stringify(state));
      emit();
    },
    reset() {
      persistence.remove();
      state = emptyState();
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      const onStorage = (event: StorageEvent) => {
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        state = parseState(persistence.read());
        emit();
      };
      if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },
    isPersistent: () => persistence.available,
  };
}

let shared: LoyaltyStore | null = null;
/** Store único do site (criado só no navegador, na primeira chamada). */
export function getLoyaltyStore(): LoyaltyStore {
  return (shared ??= createLoyaltyStore(createPersistence()));
}

/** Para testes: descarta o store compartilhado. */
export function resetSharedStore(): void {
  shared = null;
}

/** Estado usado no servidor / hidratação: sempre vazio e com a mesma referência. */
export const SERVER_STATE: LoyaltyState = emptyState();
