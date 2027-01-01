import { forwardRef, type Ref } from 'react'

import { InternalPortalHost } from '../components/InternalPortalHost'
import { InternalPortalSlot } from '../components/InternalPortalSlot'
import { usePortal, usePortalState } from '../model/usePortal'
import {
  declarePortal,
  disposePortal,
  getPortalStore,
  restoreDeclaration,
} from '../model/store'

import type {
  CreatePortalOptions,
  HostProps,
  SlotProps,
  TypedPortal,
  UsePortalReturn,
} from './types'

export function createPortal<
  const TId extends string,
  const TSlots extends readonly string[],
>(options: CreatePortalOptions<TId, TSlots>): TypedPortal<TId, TSlots[number]> {
  type TSlot = TSlots[number]

  const { id, slots, defaultSlot } = options
  if (process.env.NODE_ENV !== 'production')
    declarePortal(id, slots, defaultSlot)

  function Host<T extends keyof HTMLElementTagNameMap = 'div'>(
    props: HostProps<T>,
  ) {
    return (
      <InternalPortalHost portalId={id} defaultSlot={defaultSlot} {...props} />
    )
  }

  // forwardRef keeps `ref` working on React 18, where it is not a prop.
  const Slot = forwardRef(function Slot(
    props: Omit<SlotProps<TSlot>, 'ref'>,
    ref: Ref<HTMLDivElement>,
  ) {
    if (process.env.NODE_ENV !== 'production')
      restoreDeclaration(id, slots, defaultSlot)
    return (
      <InternalPortalSlot
        portalId={id}
        defaultSlot={defaultSlot}
        {...props}
        userRef={ref}
      />
    )
  }) as unknown as TypedPortal<TId, TSlot>['Slot']

  const useTypedPortal = (): UsePortalReturn<TSlot> => {
    if (process.env.NODE_ENV !== 'production')
      restoreDeclaration(id, slots, defaultSlot)
    const result = usePortal(id, defaultSlot)
    return result as UsePortalReturn<TSlot>
  }

  return {
    id,
    slots,
    Host,
    Slot,
    usePortal: useTypedPortal,
    useSlotKey: () =>
      usePortalState(id, defaultSlot, (state) => state.slotKey) as TSlot | null,
    // Look the store up per call: dispose() replaces it.
    setSlotKey: (key: TSlot | null) => {
      if (process.env.NODE_ENV !== 'production')
        restoreDeclaration(id, slots, defaultSlot)
      getPortalStore(id, defaultSlot).setSlotKey(key)
    },
    dispose: () => disposePortal(id),
  } as const
}
