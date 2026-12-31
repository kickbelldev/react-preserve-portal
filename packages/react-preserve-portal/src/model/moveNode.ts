/**
 * Move a container into a destination, keeping as much browser state as the
 * browser allows.
 */
export function moveNode(node: HTMLElement, target: HTMLElement) {
  if (!node.isConnected || !target.isConnected) {
    target.appendChild(node)
    return
  }
  // A ShadowRoot tracks its own activeElement, like a Document.
  const { activeElement } = node.getRootNode() as Document
  const focused = node.contains(activeElement)
    ? (activeElement as HTMLElement)
    : null
  // Even moveBefore collapses the selection of a rich text editor. Inputs keep
  // their own.
  const restoreSelection = focused?.isContentEditable && saveSelection(node)

  const restoreScroll = saveScroll(node)

  const moved = moveAtomically(node, target)
  if (!moved) target.appendChild(node)
  restoreScroll()
  if (!moved) focused?.focus({ preventScroll: true })
  if (restoreSelection) restoreSelection()
}

function moveAtomically(node: HTMLElement, target: HTMLElement) {
  if (!('moveBefore' in target) || typeof target.moveBefore !== 'function')
    return false
  try {
    target.moveBefore(node, null)
    return true
  } catch {
    // moveBefore can still throw for states the caller cannot rule out (it is
    // new and implementations differ); reinsertion preserves DOM and state.
    return false
  }
}

function saveSelection(node: HTMLElement) {
  const selection = node.ownerDocument.getSelection()
  if (!selection) return
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection
  if (!anchorNode || !focusNode || !node.contains(focusNode)) return
  return () =>
    selection.setBaseAndExtent(anchorNode, anchorOffset, focusNode, focusOffset)
}

/**
 * Reinsertion scrolls everything inside the container back to the start. So
 * does moveBefore in some Firefox versions, including 153 ESR.
 */
function saveScroll(node: HTMLElement) {
  const scrolled = [node, ...node.querySelectorAll('*')]
    .filter((element) => element.scrollTop || element.scrollLeft)
    .map((element) => [element, element.scrollLeft, element.scrollTop] as const)
  return () => {
    for (const [element, left, top] of scrolled)
      // Ignore scroll-behavior: smooth, which would animate from the start.
      element.scrollTo?.({ left, top, behavior: 'instant' })
  }
}
