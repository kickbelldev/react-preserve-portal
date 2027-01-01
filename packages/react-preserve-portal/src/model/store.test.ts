import { afterEach, describe, it, expect } from 'vitest'
import {
  DEFAULT_PORTAL_ID,
  getOrCreatePortal,
  register as registerTarget,
  setSlotKey,
} from './store'

const cleanups: (() => void)[] = []

function register(...args: Parameters<typeof registerTarget>) {
  const cleanup = registerTarget(...args)
  cleanups.push(cleanup)
  return cleanup
}

describe('store', () => {
  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup())
    for (const id of ['test-portal', 'new-portal', 'portal1', 'portal2'])
      setSlotKey(id, null)
  })

  describe('DEFAULT_PORTAL_ID', () => {
    it('has correct default portal ID', () => {
      expect(DEFAULT_PORTAL_ID).toBe('default')
    })
  })

  describe('getOrCreatePortal', () => {
    it('creates new instance for non-existent portal ID', () => {
      const instance = getOrCreatePortal('test-portal')
      expect(instance).toEqual({
        targets: new Map(),
        slotKey: null,
      })
    })

    it('returns existing instance for existing portal ID', () => {
      const instance1 = getOrCreatePortal('test-portal')
      const instance2 = getOrCreatePortal('test-portal')
      expect(instance2).toBe(instance1)
    })
  })

  describe('register', () => {
    it('registers new target', () => {
      const target = document.createElement('div')
      register('test-portal', 'test-slotKey', target)

      const instance = getOrCreatePortal('test-portal')
      expect(instance.targets.get('test-slotKey')).toBe(target)
    })

    it('overwrites when registering different target to same slot key', () => {
      const target1 = document.createElement('div')
      const target2 = document.createElement('div')

      register('test-portal', 'test-slotKey', target1)
      register('test-portal', 'test-slotKey', target2)

      const instance = getOrCreatePortal('test-portal')
      expect(instance.targets.get('test-slotKey')).toBe(target2)
      expect(instance.targets.size).toBe(1)
    })

    it('registers multiple slot keys', () => {
      const target1 = document.createElement('div')
      const target2 = document.createElement('div')

      register('test-portal', 'slotKey1', target1)
      register('test-portal', 'slotKey2', target2)

      const instance = getOrCreatePortal('test-portal')
      expect(instance.targets.size).toBe(2)
      expect(instance.targets.get('slotKey1')).toBe(target1)
      expect(instance.targets.get('slotKey2')).toBe(target2)
    })
  })

  describe('unregister', () => {
    it('removes registered target', () => {
      const target = document.createElement('div')
      const unregister = register('test-portal', 'test-slotKey', target)
      unregister()

      const instance = getOrCreatePortal('test-portal')
      expect(instance.targets.has('test-slotKey')).toBe(false)
    })
  })

  describe('setSlotKey', () => {
    it('sets portal slot key', () => {
      setSlotKey('test-portal', 'test-slotKey')
      const instance = getOrCreatePortal('test-portal')
      expect(instance.slotKey).toBe('test-slotKey')
    })

    it('sets slot key to null', () => {
      setSlotKey('test-portal', 'test-slotKey')
      setSlotKey('test-portal', null)
      const instance = getOrCreatePortal('test-portal')
      expect(instance.slotKey).toBeNull()
    })

    it('creates new instance when setting slot key to non-existent portal', () => {
      setSlotKey('new-portal', 'new-slotKey')
      const instance = getOrCreatePortal('new-portal')
      expect(instance.slotKey).toBe('new-slotKey')
    })
  })

  describe('usePortalStore', () => {
    it('verifies registered data via getOrCreatePortal', () => {
      const target = document.createElement('div')
      register('test-portal', 'test-slotKey', target)

      const instance = getOrCreatePortal('test-portal')
      expect(instance.targets.get('test-slotKey')).toBe(target)
    })

    it('manages multiple portals independently', () => {
      const target1 = document.createElement('div')
      const target2 = document.createElement('div')

      register('portal1', 'slotKey1', target1)
      register('portal2', 'slotKey2', target2)

      const instance1 = getOrCreatePortal('portal1')
      const instance2 = getOrCreatePortal('portal2')

      expect(instance1.targets.get('slotKey1')).toBe(target1)
      expect(instance2.targets.get('slotKey2')).toBe(target2)
    })
  })
})
