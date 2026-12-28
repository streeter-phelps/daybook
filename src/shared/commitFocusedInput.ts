/**
 * Makes the focused input hand over anything it only commits on blur, such as a
 * half-typed tag, and then puts focus back.
 */
export function commitFocusedInput() {
  const focused = document.activeElement
  if (!(focused instanceof HTMLInputElement)) return
  focused.blur()
  focused.focus({ preventScroll: true })
}
