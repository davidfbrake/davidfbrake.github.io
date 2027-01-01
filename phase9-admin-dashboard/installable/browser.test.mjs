// Chromium manifest-discovery and icon-decode simulation. Never connect to live hosts.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import worker from './worker.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const env = { ADMIN_HOSTNAME:'admin-test.example.workers.dev', ACCESS_AUD:'a'.repeat(64), OWNER_EMAIL:'owner@example.test' };
const origin='https://'+env.ADMIN_HOSTNAME;
const owner={access:{aud:env.ACCESS_AUD,getIdentity:async()=>({email:env.OWNER_EMAIL})}};
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const paths=new Set(['/','/app.webmanifest','/app-icon-192.png','/app-icon-512.png','/favicon.ico']);
const unexpected=[], observed=[];
let simulateOutage=false;
try {
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
  // Artificial HttpOnly cookie used only to drive synthetic Access context per request.
  // It is not a real Access cookie or a model of how Cloudflare verifies sessions.
  await context.addCookies([{name:'fixture-session',value:'owner',url:origin,httpOnly:true,secure:true,sameSite:'Lax'}]);
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin||!paths.has(url.pathname)||url.search){
      unexpected.push(url.pathname);return route.abort();
    }
    if(simulateOutage) return route.abort('internetdisconnected');
    const cookies=(await route.request().allHeaders()).cookie||'';
    const verified=cookies.split(/;\s*/).includes('fixture-session=owner');
    const method=route.request().method();
    const r=await worker.fetch(new Request(url,{method}),env,verified?owner:{});
    observed.push({path:url.pathname,status:r.status,verified});
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  assert.equal((await page.goto(origin+'/')).status(),200);
  const link=page.locator('link[rel=manifest]');
  assert.equal(await link.getAttribute('href'),'/app.webmanifest');
  assert.equal(await link.getAttribute('crossorigin'),'use-credentials');
  const cdp=await context.newCDPSession(page);
  const result=await cdp.send('Page.getAppManifest');
  assert.equal(result.url,origin+'/app.webmanifest');
  assert.deepEqual(result.errors,[]);
  const manifest=JSON.parse(result.data);
  assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');assert.equal(manifest.display,'standalone');
  assert.ok(observed.some(x=>x.path==='/app.webmanifest'&&x.status===200&&x.verified));
  const dimensions=await page.evaluate(async icons=>{
    return Promise.all(icons.map(async src=>{
      const image=new Image();image.src=src;
      await image.decode();return [image.naturalWidth,image.naturalHeight];
    }));
  },manifest.icons.map(i=>i.src));
  assert.deepEqual(dimensions,[[192,192],[512,512]]);
  for(const size of [192,512])assert.ok(observed.some(x=>x.path==='/app-icon-'+size+'.png'&&x.status===200&&x.verified));
  assert.equal(await page.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).length),0);
  assert.deepEqual(await page.evaluate(async()=>await caches.keys()),[]);
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
  console.log('PASS: credentialed manifest discovery and valid 192/512 PNG decode, no service worker or web storage');
  // Explicit test-side network interruption, not a claim about native app/browser history.
  simulateOutage=true;
  await assert.rejects(page.reload(),/ERR_INTERNET_DISCONNECTED|net::ERR/);
  simulateOutage=false;
  // The browser may still be committing its internal offline error page.
  // Close that tab and use a fresh tab in the same cookie-cleared context.
  await page.close();
  // Clearing the fake session and re-requesting all resources must deny them.
  await context.clearCookies();
  const deniedPage=await context.newPage();
  deniedPage.on('pageerror',e=>errors.push(e.message));
  for(const path of ['/', '/app.webmanifest','/app-icon-192.png','/app-icon-512.png']){
    const r=await deniedPage.goto(origin+path);assert.equal(r.status(),403);
    assert.equal(await r.text(),'Access denied.');
    assert.ok(observed.some(x=>x.path===path&&x.status===403&&!x.verified));
  }
  assert.deepEqual(unexpected,[]);
  assert.deepEqual(errors,[]);
  console.log('PASS: simulated connection loss blocks reload; after fixture session removal every resource denied; no external requests');
  await context.close();
} finally {await browser.close();}
console.log('PASS: installable alternate candidate browser checks. Native device installation and live Access gates HOLD.');
