import { useSyncExternalStore, type ComponentProps } from 'react'

const changed = 'fastui:navigate'

export function navigate(to: string) {
  history.pushState(null, '', to)
  window.dispatchEvent(new Event(changed))
  window.scrollTo(0, 0)
}

export function usePath() {
  return useSyncExternalStore(
    (fn) => {
      window.addEventListener('popstate', fn)
      window.addEventListener(changed, fn)
      return () => {
        window.removeEventListener('popstate', fn)
        window.removeEventListener(changed, fn)
      }
    },
    () => location.pathname,
  )
}

export function Link({ href, onClick, ...props }: ComponentProps<'a'> & { href: string }) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
        event.preventDefault()
        navigate(href)
      }}
      {...props}
    />
  )
}
