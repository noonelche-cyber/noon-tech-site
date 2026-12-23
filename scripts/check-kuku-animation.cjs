const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const page=await browser.newPage({viewport:{width:320,height:680}});
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>console.log(e.message));
  const base=new URL('/apps/kuku/',process.argv[2]||'http://127.0.0.1:8966');
  const go=path=>page.goto(new URL(path,base).href);
  const talking=async name=>page.waitForFunction(n=>[...document.querySelectorAll('img.voicing')].some(i=>i.src.endsWith(n+'2.webp')&&i.naturalWidth),name);
  const idle=async()=>assert.equal(await page.locator('img.voicing, img[src*="/poses/"]').count(),0);
  await go('?lang=fr');
  for(const node of await page.locator('[data-voice]').all()){
   const name=await node.getAttribute('data-voice');
   const btn=node.locator('.listen');
   await btn.click();
   await talking(name);
   assert.equal(await page.locator('.voicing').count(),1);
   await btn.click();
   await idle();
  }
  console.log('12 cards OK');
  await go('get/?c=pelusa');await page.click('.listen');await talking('pelusa');
  await go('bienvenue/?lang=fr');await page.waitForSelector('#profs');
  await page.locator('#profs .listen').first().click();await talking('clara');
  await page.locator('#profs .listen').nth(1).click();await talking('bruno');
  assert.equal(await page.locator('.voicing').count(),1);
  await page.selectOption('#site-language','de');await idle();
  await go('dico/?d=miel&lang=fr');
  await page.click('.listen');await talking('clara');await talking('bruno');
  await page.waitForSelector('img.voicing[src$="bruno0.webp"]');
  await talking('kuku');
  await page.waitForSelector('.listen[aria-pressed=false]');await idle();
  await page.emulateMedia({reducedMotion:'reduce'});await page.click('.listen');
  await page.waitForSelector('details[open]');await idle();
  console.log('Get, catalogue, switch, language, Clara-Bruno-Kuku, end and reduced motion OK');
 }finally{await browser.close()}
})();
