import { catalogPath } from './mount'
import { restoreAvatars, syncAvatars } from './product-avatars'
import { restoreLanguage } from './locale'
import '@fontsource-variable/inter'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/noto-sans-sc'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import { restoreLook, syncLook } from './look'
import { loadKit, kit } from './kit-index'
import './gallery.css'

restoreLanguage()
restoreAvatars()
window.addEventListener('storage', syncAvatars)
restoreLook()
window.addEventListener('storage', syncLook)
const kitDoc = kit.find((doc) => catalogPath(location.pathname).replace(/\/$/, '') === `/kit/${doc.slug}`)
if (kitDoc) await loadKit(kitDoc.slug)

// Built pages already contain this content. It stays on screen until the first render replaces it.
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
