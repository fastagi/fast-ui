// Bundle the same vectors, palette and localized names as the Web component. No network at runtime.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const web = fileURLToPath(new URL('../../../web/', import.meta.url))
const require = createRequire(join(web, 'package.json'))
const { createServer } = await import(require.resolve('vite'))
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const dest = process.argv[2]
mkdirSync(dest, {recursive:true})
const vite = await createServer({ configFile:join(web,'vite.config.ts'), server:{ middlewareMode:true, hmr:false, ws:false }, logLevel:'error' })
try {
  const { AgentSprite, spriteShapes, spriteKinds } = await vite.ssrLoadModule(join(web, 'components/fastui/agent-sprite.tsx'))
  const { sprites, familyOf, families } = await vite.ssrLoadModule('/sprites.ts')
  const palette = new Map([...readFileSync(join(web,'styles/base.css'),'utf8').matchAll(/--fu-sprite-(\w+): rgb\(([^)]+)\);/g)].map(([,id,channels])=>[id,'#'+channels.split(' ').map(n=>Number(n).toString(16).padStart(2,'0')).join('')]))
  const data = spriteKinds.map(id=>{
    const [path,x,y,dx,dy,mood]=spriteShapes[id]
    const [zh,en,note,noteEN]=sprites[id]
    const color=palette.get(id)
    if(!color || !zh || !en)throw Error(id)
    const raw=renderToStaticMarkup(createElement(AgentSprite,{kind:id,size:240}))
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
      .replace(/var\(--fu-sprite-(\w+)\)/g,(_,name)=>palette.get(name))
    if(raw.includes('undefined'))throw Error(id)
    writeFileSync(join(dest,id+'.svg'),raw)
    return {id,zh,en,note,noteEN,color,x,y,dx,dy,mood,path,family:familyOf(id)}
  })
  if (new Set(data.map(s=>s.path)).size!==100) throw Error('Expected 100 distinct bodies')
  writeFileSync(join(dest,'catalog.json'), JSON.stringify({families,data}))
} finally { await vite.close() }
