import { useMemo, useSyncExternalStore } from 'react'

import { DEFAULT_PORTAL_ID, getPortalStore, type PortalInstance } from './store'
import { useCommittedEffect } from './useCommittedEffect'

/**
 * Read one value from a portal's state. Re-renders only when that value
 * changes, so `select` must not create a new object on each call.
 */
export function usePortalState<T>(
  portalId: string,
  defaultSlot: string | undefined,
  select: (state: PortalInstance) => T,
) {
  const store = getPortalStore(portalId, defaultSlot)
  // Retain hidden owners too; retain/release never schedule React updates.
  useCommittedEffect(store.retain, [store])
  return useSyncExternalStore(
    store.subscribe,
    () => select(store.getSnapshot()),
    () => select(store.getServerSnapshot()),
  )
}

export function usePortal(
  portalId: string = DEFAULT_PORTAL_ID,
  defaultSlot?: string,
) {
  const state = usePortalState(portalId, defaultSlot, (current) => current)
  const store = getPortalStore(portalId, defaultSlot)

  // Stable while the snapshot is unchanged, so the result is safe in deps.
  return useMemo(
    () => ({
      ...state,
      setSlotKey: store.setSlotKey,
      setReturnPath: store.setReturnPath,
      reset: store.reset,
      registerTarget: store.registerTarget,
      unregisterTarget: store.unregisterTarget,
    }),
    [state, store],
  )
}
