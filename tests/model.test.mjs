import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  THEMES,PLANTS,sourceUrl,validateCatalogue,tokens,filterRecords,graph,compare,selectVisible
} from '../site/model.mjs';

const raw=JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url)));
const records=validateCatalogue(raw);

// Independent factual accession/date table and manual theme incidence masks.
const expected=[
  ['OSD-59','2014-05-12','mizuna',1],
  ['OSD-267','2020-02-21','lettuce',1],
  ['OSD-269','2020-02-21','lettuce',1],
  ['OSD-301','2020-04-30','rocket',2],
  ['OSD-314','2021-01-20','arabidopsis',14],
  ['OSD-375','2021-05-20','grass',18],
  ['OSD-622','2023-12-12','wheat',9],
  ['OSD-655','2025-12-22','mizuna',5]
];
const tags=['foliage','early','light','gravity','root-shoot'];

function bits(n) {
  let count=0;
  for(let i=0;i<5;i++) if(n&(1<<i)) count++;
  return count;
}

test('eight exact verified identifiers, release dates, plant categories and source URLs',()=>{
  assert.deepEqual(records.map(r=>[r.id,r.release,r.plantKey]),
    expected.map(r=>r.slice(0,3)));
  for(const r of records) {
    const u=new URL(sourceUrl(r.id));
    assert.equal(u.origin,'https://osdr.nasa.gov');
    assert.equal(u.pathname,'/bio/repo/data/studies/'+r.id);
    assert.equal(u.search,'');
    assert.equal(u.hash,'');
  }
  assert.match(records[3].plant,/Eruca vesicaria/);
  assert.match(records[1].plant,/plant subject/);
});

test('all 42 plant/theme filter combinations against independent masks',()=>{
  let count=0;
  for(const plant of ['all',...Object.keys(PLANTS)]) {
    for(const theme of ['all',...tags]) {
      const want=expected.filter(r=>(plant==='all'||plant===r[2])&&
        (theme==='all'||Boolean(r[3]&(1<<tags.indexOf(theme))))).map(r=>r[0]);
      assert.deepEqual(filterRecords(records,{plant,theme}).map(r=>r.id),want);
      count++;
    }
  }
  assert.equal(count,42);
});

test('all 256 visible subsets graph edges and theme counts via independent bit masks',()=>{
  let count=0;
  for(let subset=0;subset<256;subset++) {
    const chosen=records.filter((_,i)=>subset&(1<<i));
    const rows=expected.filter((_,i)=>subset&(1<<i));
    const g=graph(chosen);
    const links=rows.flatMap(r=>tags.filter((_,i)=>r[3]&(1<<i))
      .map(theme=>r[0]+'|'+theme));
    assert.deepEqual(g.studies,rows.map(r=>r[0]));
    assert.deepEqual(g.edges.map(e=>e.study+'|'+e.theme),links);
    assert.deepEqual(g.themes.map(t=>t.count),
      tags.map((_,i)=>rows.filter(r=>r[3]&(1<<i)).length));
    count++;
  }
  assert.equal(count,256);
});

test('all 64 comparison pairs, shared/union/left/right sets and exact Jaccard',()=>{
  let checks=0;
  for(const a of expected) for(const b of expected) {
    const r=compare(records,a[0],b[0]);
    const common=a[3]&b[3],union=a[3]|b[3];
    const set=n=>tags.filter((_,i)=>n&(1<<i));
    assert.deepEqual(r.shared,set(common));
    assert.deepEqual(r.union,set(union));
    assert.deepEqual(r.leftOnly,set(a[3]&~b[3]));
    assert.deepEqual(r.rightOnly,set(b[3]&~a[3]));
    assert.equal(r.intersectionSize,bits(common));
    assert.equal(r.unionSize,bits(union));
    assert.equal(r.jaccard,bits(common)/bits(union));
    checks++;
  }
  assert.equal(checks,64);
});

test('default graph and meaningful known pair outcomes',()=>{
  const g=graph(records);
  assert.equal(g.edges.length,13);
  assert.deepEqual(g.themes.map(t=>t.count),[5,3,2,2,1]);
  const c=compare(records,'OSD-314','OSD-622');
  assert.deepEqual(c.shared,['gravity']);
  assert.equal(c.unionSize,4);
  assert.equal(c.jaccard,0.25);
  assert.equal(compare(records,'OSD-267','OSD-269').jaccard,1);
  assert.equal(compare(records,'OSD-301','OSD-267').jaccard,0);
});

test('local AND-token search, conjunctive filters, selection preservation and empty',()=>{
  assert.deepEqual(tokens('  LETTUCE  2020 '),['lettuce','2020']);
  assert.deepEqual(filterRecords(records,{query:'LETTUCE 2020'}).map(r=>r.id),
    ['OSD-267','OSD-269']);
  assert.deepEqual(filterRecords(records,{query:'OSD-314',theme:'gravity'}).map(r=>r.id),
    ['OSD-314']);
  assert.deepEqual(filterRecords(records,{query:'light',plant:'mizuna'}).map(r=>r.id),
    ['OSD-655']);
  assert.deepEqual(filterRecords(records,{query:'unknown-no-match'}),[]);
  assert.equal(selectVisible(records,'OSD-314'),'OSD-314');
  assert.equal(selectVisible(records.slice(0,2),'OSD-314'),'OSD-59');
  assert.equal(selectVisible([],'OSD-314'),null);
});

test('invalid catalogue, duplicate ID/theme, date, query, source path and unknown comparison',()=>{
  assert.throws(()=>validateCatalogue({records:[]}));
  assert.throws(()=>validateCatalogue({records:[...records.slice(0,7),records[0]]}));
  assert.throws(()=>validateCatalogue({records:[
    {...records[0],tags:['foliage','foliage']},...records.slice(1)
  ]}));
  assert.throws(()=>validateCatalogue({records:[{...records[0],release:'2021-02-30'},...records.slice(1)]}));
  assert.throws(()=>sourceUrl('OSD-59/elsewhere'));
  assert.throws(()=>sourceUrl('https://other.example/'));
  assert.throws(()=>filterRecords(records,{query:'x'.repeat(81)}));
  assert.throws(()=>filterRecords(records,{theme:'constructor'}));
  assert.throws(()=>compare(records,'missing','OSD-59'));
});

test('exact canonical, constrained CSP, and content-hash asset references',()=>{
  const read=p=>fs.readFileSync(new URL('../site/'+p,import.meta.url));
  const html=read('index.html').toString();
  const app=read('app.mjs').toString();
  const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex').slice(0,12);
  const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1);
  assert.equal(links[0][1],'https://brajesh31-dev.github.io/orbital-herbarium-index/');
  assert.match(html,/default-src 'none'/);
  for(const p of ['style.css','app.mjs','herbarium.svg']) {
    assert.ok(html.includes('./'+p+'?v='+hash(p)),p);
  }
  for(const p of ['model.mjs','catalogue.json']) assert.ok(app.includes('./'+p+'?v='+hash(p)),p);
  assert.deepEqual(Object.keys(THEMES),tags);
});
