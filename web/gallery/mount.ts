/** Public URLs include the deployment prefix. The catalog always uses root-relative IDs. */
export const mount = import.meta.env.BASE_URL.replace(/\/$/, '')

export function publicPath(path: string, prefix = mount) {
  if (!prefix || !path.startsWith('/') || path.startsWith('//')) return path
  return prefix + (path === '/' ? '' : path)
}

export function catalogPath(path: string, prefix = mount) {
  if (!prefix) return path
  if (path === prefix) return '/'
  return path.startsWith(prefix + '/') ? path.slice(prefix.length) : path
}
