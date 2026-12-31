import type { CSSProperties } from 'react'

/**
 * Apply a React style object to an element React does not render. Returns a
 * cleanup that clears only these properties.
 */
export function applyStyle(node: HTMLElement, style: CSSProperties) {
  const target = node.style as unknown as Record<string, string>
  const set = (key: string, value: string) => {
    if (key.startsWith('--')) node.style.setProperty(key, value)
    else target[key] = value
  }
  const keys = Object.keys(style)
  for (const key of keys) {
    const value: unknown = style[key as keyof CSSProperties]
    if (value == null || typeof value === 'boolean') continue
    if (typeof value !== 'number' || key.startsWith('--')) {
      set(key, String(value))
      continue
    }
    // Numbers are pixels unless the property takes a plain number, such as
    // opacity. The browser rejects a plain number where it needs a length.
    // Clear first: an earlier shorthand may already have set this property.
    set(key, '')
    set(key, `${value}`)
    if (!target[key]) set(key, `${value}px`)
  }
  return () => keys.forEach((key) => set(key, ''))
}
