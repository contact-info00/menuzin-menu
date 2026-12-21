/** Restore window scroll without inheriting CSS `scroll-behavior: smooth`. */
export function restoreWindowScrollInstant(scrollY: number) {
  if (typeof window === 'undefined') {
    return
  }

  const html = document.documentElement
  const previousScrollBehavior = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'
  window.scrollTo(0, scrollY)
  html.style.scrollBehavior = previousScrollBehavior
}
