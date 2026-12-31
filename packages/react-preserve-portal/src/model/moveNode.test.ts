import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { moveNode } from './moveNode'

let node: HTMLElement
let from: HTMLElement
let to: HTMLElement

beforeEach(() => {
  document.body.innerHTML =
    '<div id="from"><div id="node"><input /><p></p></div></div><div id="to"></div>'
  ;[from, node, to] = ['from', 'node', 'to'].map(
    (id) => document.getElementById(id)!,
  )
})
afterEach(() => {
  document.body.innerHTML = ''
})

it('restores focus and scroll when the browser has no moveBefore', () => {
  const input = node.querySelector('input')!
  const scroller = node.querySelector('p')!
  const scrollTo = vi.fn()
  scroller.scrollTo = scrollTo
  scroller.scrollTop = 120
  input.focus()

  moveNode(node, to)
  expect(to.firstChild).toBe(node)
  expect(document.activeElement).toBe(input)
  expect(scrollTo.mock.calls).toEqual([
    [{ left: 0, top: 120, behavior: 'instant' }],
  ])
})

it('does not take focus from elements outside the container', () => {
  const outside = document.createElement('button')
  document.body.append(outside)
  outside.focus()
  moveNode(node, to)
  expect(document.activeElement).toBe(outside)
})

it('leaves focus to moveBefore but still restores scroll', () => {
  const input = node.querySelector('input')!
  const focus = vi.spyOn(input, 'focus')
  const moveBefore = vi.fn((child: Node) => to.append(child))
  Object.defineProperty(to, 'moveBefore', { value: moveBefore })
  const scroller = node.querySelector('p')!
  scroller.scrollTo = vi.fn()
  scroller.scrollLeft = 30
  input.focus()
  focus.mockClear()
  moveNode(node, to)
  expect(moveBefore).toHaveBeenCalledWith(node, null)
  expect(focus).not.toHaveBeenCalled()
  expect(scroller.scrollTo).toHaveBeenCalledWith({
    left: 30,
    top: 0,
    behavior: 'instant',
  })
})

it('attaches a detached container without reading browser state', () => {
  node.remove()
  const query = vi.spyOn(node, 'querySelectorAll')
  moveNode(node, to)
  moveNode(node, document.createElement('div'))
  expect(query).not.toHaveBeenCalled()
  expect(from.childNodes).toHaveLength(0)
})

it('lays out reinserted content before the browser runs its next task', () => {
  const parents: (ParentNode | null)[] = []
  vi.spyOn(node, 'getBoundingClientRect').mockImplementation(() => {
    parents.push(node.parentNode)
    return new DOMRect()
  })
  moveNode(node, to)
  node.remove()
  moveNode(node, from)
  expect(parents).toEqual([to, from])

  Object.defineProperty(to, 'moveBefore', {
    value: (child: Node) => to.append(child),
  })
  moveNode(node, to)
  node.remove()
  moveNode(node, to)
  expect(parents).toHaveLength(2)
})
