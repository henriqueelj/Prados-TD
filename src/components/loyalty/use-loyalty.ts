import { useSyncExternalStore } from "react";
import { balanceOf } from "@/lib/loyalty/ledger";
import { getLoyaltyStore, SERVER_STATE } from "@/lib/loyalty/store";

const noopSubscribe = () => () => {};

/** Estado do programa para os componentes (sincroniza entre abas; no servidor, sempre vazio). */
export function useLoyalty() {
  const store = getLoyaltyStore();
  const state = useSyncExternalStore(store.subscribe, store.getState, () => SERVER_STATE);
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return {
    store,
    state,
    balance: balanceOf(state),
    /** false quando o storage do navegador falhou (dados só em memória). */
    persistent: !hydrated || store.isPersistent(),
  };
}
