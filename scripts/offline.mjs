import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('docs', { recursive: true, withFileTypes: true })
  .filter((o) => o.isFile() && !['sw.js', '.nojekyll'].includes(o.name))
  .map((o) =>
    (o.parentPath + '/' + o.name)
      .replaceAll('\\', '/')
      .replace(/^docs\//, './'),
  )
  .sort()
const version = createHash('sha256')
for (const file of files) version.update(readFileSync('docs/' + file))
writeFileSync('docs/.nojekyll', '')
writeFileSync(
  'docs/sw.js',
  `
const prefix='daybohoc-'+self.registration.scope+'-'
const cacheName=prefix+'${version.digest('hex').slice(0, 14)}'
const files=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const key=e.request.mode==='navigate'?'./index.html':e.request
 const store=await caches.open(cacheName)
 if(e.request.mode==='navigate'){
 try{const fresh=await fetch(e.request);if(fresh.ok)return fresh}catch{}
 }
 return (await store.match(key))||fetch(e.request)
 })())
})
`,
)
