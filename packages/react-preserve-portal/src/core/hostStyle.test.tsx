import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { createPortal } from './createPortal'

const Portal = createPortal({
  id: 'host-style',
  slots: ['main'],
  defaultSlot: 'main',
})

function App(props: {
  className?: string
  style?: CSSProperties
  onLayout?: (container: HTMLElement) => void
}) {
  const { onLayout, ...host } = props
  return (
    <>
      <Portal.Host {...host}>
        <Content onLayout={onLayout} />
      </Portal.Host>
      <Portal.Slot slotKey="main" />
    </>
  )
}
function Content({ onLayout }: { onLayout?: (el: HTMLElement) => void }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    onLayout?.(ref.current!.parentElement!)
  })
  return <p ref={ref} data-testid="content" />
}
const container = () => screen.getByTestId('content').parentElement!

it('adds no attributes to the container by default', () => {
  render(<App />)
  expect(container().attributes).toHaveLength(0)
})

it('applies, updates and removes className and style on the same container', () => {
  const view = render(
    <App className="fill dark" style={{ height: '100%', color: 'red' }} />,
  )
  const node = container()
  expect(node.className).toBe('fill dark')
  expect(node.style.height).toBe('100%')

  // Properties set by other code survive an update.
  node.style.outline = 'none'
  view.rerender(<App className="fill" style={{ height: '50%' }} />)
  expect(container()).toBe(node)
  expect(node.className).toBe('fill')
  expect(node.style.height).toBe('50%')
  expect(node.style.color).toBe('')

  view.rerender(<App />)
  expect(node.hasAttribute('class')).toBe(false)
  expect(node.style.height).toBe('')
  expect(node.style.outline).toBe('none')
})

it('treats values like React: px for lengths, plain numbers, custom properties', () => {
  const style = {
    margin: '5px',
    marginTop: 10,
    width: 320,
    opacity: 0.5,
    zIndex: 2,
    height: undefined,
    '--ratio': 2,
  } as CSSProperties
  render(<App style={style} />)
  const applied = container().style
  expect(applied.marginTop).toBe('10px')
  expect(applied.marginLeft).toBe('5px')
  expect(applied.width).toBe('320px')
  expect(applied.opacity).toBe('0.5')
  expect(applied.zIndex).toBe('2')
  expect(applied.height).toBe('')
  expect(applied.getPropertyValue('--ratio')).toBe('2')
})

it('updates the container before layout effects in the content measure it', () => {
  const seen: string[] = []
  const onLayout = (node: HTMLElement) => seen.push(node.style.width)
  const view = render(<App style={{ width: '10px' }} onLayout={onLayout} />)
  view.rerender(<App style={{ width: '20px' }} onLayout={onLayout} />)
  expect(seen).toEqual(['10px', '20px'])
})
