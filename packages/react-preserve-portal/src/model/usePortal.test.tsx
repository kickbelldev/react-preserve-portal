import { renderHook, act } from '@testing-library/react'
import { afterEach, describe, it, expect } from 'vitest'
import { register, setSlotKey } from './store'
import { usePortal } from './usePortal'

const cleanups: (() => void)[] = []

describe('usePortal', () => {
  afterEach(() => {
    act(() => {
      cleanups.splice(0).forEach((cleanup) => cleanup())
      setSlotKey('test-portal', null)
    })
  })

  it('uses hook with default portal ID', () => {
    const { result } = renderHook(() => usePortal())

    expect(result.current.slotKey).toBeNull()
    expect(result.current.targets.size).toBe(0)
    expect(typeof result.current.setSlotKey).toBe('function')
    expect(typeof result.current.registerTarget).toBe('function')
  })

  it('uses hook with custom portal ID', () => {
    const { result } = renderHook(() => usePortal('custom-portal'))

    expect(result.current.slotKey).toBeNull()
  })

  it('sets slot key with setSlotKey', () => {
    const { result } = renderHook(() => usePortal('test-portal'))

    act(() => {
      result.current.setSlotKey('test-slotKey')
    })

    expect(result.current.slotKey).toBe('test-slotKey')
  })

  it('sets slot key to null with setSlotKey', () => {
    const { result } = renderHook(() => usePortal('test-portal'))

    act(() => {
      result.current.setSlotKey('test-slotKey')
      result.current.setSlotKey(null)
    })

    expect(result.current.slotKey).toBeNull()
  })

  it('registers target with registerTarget', () => {
    const { result } = renderHook(() => usePortal('test-portal'))
    const target = document.createElement('div')

    act(() => {
      cleanups.push(result.current.registerTarget('test-slotKey', target))
    })

    expect(result.current.targets.get('test-slotKey')).toBe(target)
  })

  it('removes target with the cleanup from registerTarget', () => {
    const { result } = renderHook(() => usePortal('test-portal'))
    const target = document.createElement('div')

    act(() => {
      const cleanup = result.current.registerTarget('test-slotKey', target)
      cleanup()
    })

    expect(result.current.targets.has('test-slotKey')).toBe(false)
  })

  it('detects externally registered target', () => {
    const { result } = renderHook(() => usePortal('test-portal'))
    const target = document.createElement('div')

    act(() => {
      cleanups.push(register('test-portal', 'external-slotKey', target))
    })

    expect(result.current.targets.get('external-slotKey')).toBe(target)
  })

  it('registers and manages multiple targets', () => {
    const { result } = renderHook(() => usePortal('test-portal'))
    const target1 = document.createElement('div')
    const target2 = document.createElement('div')

    act(() => {
      cleanups.push(result.current.registerTarget('slotKey1', target1))
      cleanups.push(result.current.registerTarget('slotKey2', target2))
    })

    expect(result.current.targets.size).toBe(2)
    expect(result.current.targets.get('slotKey1')).toBe(target1)
    expect(result.current.targets.get('slotKey2')).toBe(target2)
  })

  it('references different portal instance when portal ID changes', () => {
    const { result, rerender } = renderHook(
      ({ portalId }) => usePortal(portalId),
      {
        initialProps: { portalId: 'portal1' },
      },
    )

    act(() => {
      result.current.setSlotKey('slotKey1')
    })

    expect(result.current.slotKey).toBe('slotKey1')

    rerender({ portalId: 'portal2' })

    expect(result.current.slotKey).toBeNull()
  })
})
