/**
 * Radix only restores focus automatically for dialogs opened through its own trigger.
 * Our drawers and the search overlay are opened from shared state (buttons, keyboard shortcut, toasts),
 * so the opener is remembered here and focus is handed back to it when the dialog closes.
 */
let opener: HTMLElement | null = null

export function rememberOpener(element: Element | null = document.activeElement): void {
  // Some browsers do not focus a button on click, leaving <body> active; never let that replace an explicit opener.
  if (element === document.body) return
  opener = element instanceof HTMLElement ? element : null
}

/** Use as `onCloseAutoFocus`: refocuses the remembered opener when it is still on the page. */
export function restoreOpener(event: Event): void {
  const target = opener
  opener = null
  if (target?.isConnected) {
    event.preventDefault()
    target.focus()
  }
}
