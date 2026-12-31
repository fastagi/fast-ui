import { publicPath, catalogPath } from './mount'
import { useSyncExternalStore, type ComponentProps } from 'react'

const changed = 'fastui:navigate'

let serverPath = '/'
/** Only for building pages. */
export const setServerPath = (path: string) => { serverPath = path }

export function navigate(to: string) {
  history.pushState(null, '', publicPath(to))
  window.dispatchEvent(new Event(changed))
  window.scrollTo(0, 0)
}

function subscribe(fn: () => void) {
  window.addEventListener('popstate', fn)
  window.addEventListener(changed, fn)
  return () => {
    window.removeEventListener('popstate', fn)
    window.removeEventListener(changed, fn)
  }
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => catalogPath(location.pathname), () => serverPath)
}

export function useKitCollection() {
  return useSyncExternalStore(subscribe, () => new URLSearchParams(location.search).get('collection'), () => null)
}

export function useScreenSelection(key: 'task' | 'decision' | 'sprite' | 'mood' | 'flow' | 'screen' | 'view') {
  return useSyncExternalStore(subscribe, () => new URLSearchParams(location.search).get(key), () => null)
}

/** Called on in-demo navigation only. Never copy a typed title or message into the address. */
export function openScreen(screen: 'inbox' | 'workbench' | 'tasks', id?: string) {
  const params = new URLSearchParams()
  if (new URLSearchParams(location.search).get('preview') === '1') params.set('preview', '1')
  if (id) params.set(screen === 'inbox' ? 'decision' : 'task', id)
  navigate('/screens/' + screen + (params.size ? '?' + params : ''))
}

export function toggleScreenPreview() {
  const params = new URLSearchParams(location.search)
  if (params.get('preview') === '1') params.delete('preview')
  else params.set('preview', '1')
  navigate(catalogPath(location.pathname) + (params.size ? '?' + params : ''))
}

export function useScreenPreview() {
  return useSyncExternalStore(subscribe, () => new URLSearchParams(location.search).get('preview') === '1', () => false)
}

export function Link({ href, onClick, ...props }: ComponentProps<'a'> & { href: string }) {
  return (
    <a
      href={publicPath(href)}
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
