const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((req,res)=>{
  let route=new URL(req.url,'http://localhost').pathname;
  if(route.startsWith('/orbital-herbarium-index/')) {
    route=route.slice('/orbital-herbarium-index'.length);
  }
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    res.statusCode=404;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  res.end(fs.readFileSync(file));
});

async function equal(page,selector,value) {
  assert.equal(await page.locator(selector).textContent(),String(value));
}

async function graph(page,studies,edges,counts) {
  const found=await page.locator('[data-graph-study]').evaluateAll(
    els=>els.map(el=>el.getAttribute('data-graph-study')));
  assert.deepEqual(found,studies);
  assert.equal(await page.locator('[data-edge]').count(),edges);
  assert.equal(await page.locator('[data-record]').count(),studies.length);
  const themes=['foliage','early','light','gravity','root-shoot'];
  for(let i=0;i<themes.length;i++) {
    await equal(page,'[data-theme-count="'+themes[i]+'"]',counts[i]);
  }
  await equal(page,'#graph-count',edges+' visible study–theme links');
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.right>width+1||r.left<-1);
      }).slice(0,8).map(e=>({id:e.id,tag:e.tagName,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  const all=['OSD-59','OSD-267','OSD-269','OSD-301','OSD-314','OSD-375','OSD-622','OSD-655'];
  await equal(page,'#count','8 of 8 records visible');
  await graph(page,all,13,[5,3,2,2,1]);
  await equal(page,'#detail-title','OSD-314');
  assert.equal(await page.locator('#graph .graph-edge.active').count(),3);
  assert.equal(await page.locator('[data-edge="OSD-314|gravity"]').count(),1);
  assert.equal(await page.locator('#detail-content a').getAttribute('href'),
    'https://osdr.nasa.gov/bio/repo/data/studies/OSD-314');
  for(const id of all) {
    assert.equal(await page.locator('[data-record="'+id+'"] a').getAttribute('href'),
      'https://osdr.nasa.gov/bio/repo/data/studies/'+id);
  }
  await equal(page,'#jaccard','0.25');
  await equal(page,'#ratio','1 shared / 4 union');
  await equal(page,'#shared','Gravity topic');
  await equal(page,'#left-only','Seed / seedling · Light topic');
  await equal(page,'#right-only','Foliage / leafy crop');
  assert.match(await page.locator('[data-record="OSD-622"]').textContent(),/2023-12-12/);
  await overflow(page);

  await page.locator('[data-select="OSD-622"]').focus();
  await page.keyboard.press('Enter');
  await equal(page,'#detail-title','OSD-622');
  assert.equal(await page.locator('[data-select="OSD-622"]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await page.locator('#graph .graph-edge.active').evaluateAll(
    els=>els.map(el=>el.getAttribute('data-edge'))),['OSD-622|foliage','OSD-622|gravity']);

  await page.locator('#theme').selectOption('gravity');
  await graph(page,['OSD-314','OSD-622'],5,[1,1,1,2,0]);
  await equal(page,'#detail-title','OSD-622');
  await page.locator('#query').fill('OSD-314');
  await graph(page,['OSD-314'],3,[0,1,1,1,0]);
  await equal(page,'#detail-title','OSD-314');
  await equal(page,'#jaccard','0.25');
  await page.locator('#clear').click();
  await page.locator('#query').fill('light');
  await graph(page,['OSD-314','OSD-655'],5,[1,1,2,1,0]);
  await page.locator('#plant').selectOption('mizuna');
  await graph(page,['OSD-655'],2,[1,0,1,0,0]);
  await equal(page,'#detail-title','OSD-655');
  await page.locator('#query').fill('no matching record');
  await graph(page,[],0,[0,0,0,0,0]);
  assert.equal(await page.locator('#empty').isVisible(),true);
  await equal(page,'#detail-title','No selection');
  await equal(page,'#jaccard','0.25');
  await page.locator('#clear').focus();
  await page.keyboard.press('Enter');
  await graph(page,all,13,[5,3,2,2,1]);
  await equal(page,'#detail-title','OSD-59');

  await page.locator('#left').selectOption('OSD-267');
  await page.locator('#right').selectOption('OSD-269');
  await equal(page,'#jaccard','1.00');
  await equal(page,'#ratio','1 shared / 1 union');
  await page.locator('#right').selectOption('OSD-301');
  await equal(page,'#jaccard','0.00');
  await equal(page,'#left-only','Foliage / leafy crop');
  await equal(page,'#right-only','Seed / seedling');
  await page.locator('#swap').click();
  assert.equal(await page.locator('#left').inputValue(),'OSD-301');
  assert.equal(await page.locator('#right').inputValue(),'OSD-267');
  await equal(page,'#jaccard','0.00');
  await equal(page,'#left-only','Seed / seedling');
  await equal(page,'#right-only','Foliage / leafy crop');
  await overflow(page);
  assert.deepEqual(errors,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json*',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"records":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json*');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await equal(page,'#count','8 of 8 records visible');
  await equal(page,'#jaccard','0.25');
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath&&fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/orbital-herbarium-index/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue, retry and actual 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
