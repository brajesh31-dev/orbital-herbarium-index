import {
  THEMES,PLANTS,validateCatalogue,filterRecords,graph,compare,sourceUrl,selectVisible
} from './model.mjs?v=114417902159';

const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
let records=[],visible=[],selected='OSD-314';

function node(tag,text,className) {
  const el=document.createElement(tag);
  if (text!==undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}

function svg(tag,attrs,text) {
  const el=document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
  if (text!==undefined) el.textContent=text;
  return el;
}

function option(parent,value,text) {
  const o=node('option',text);
  o.value=value;
  parent.append(o);
}

function source(record) {
  const a=node('a','Official '+record.id+' record');
  a.href=sourceUrl(record.id);
  return a;
}

function themeText(tags) {
  return tags.length?tags.map(t=>THEMES[t]).join(' · '):'None';
}

function renderGraph() {
  const result=graph(visible);
  const board=$('graph');
  board.replaceChildren();
  board.setAttribute('viewBox','0 0 790 450');
  board.setAttribute('aria-label',result.studies.length+' visible records, '+
    result.edges.length+' curated theme connections. Text equivalent follows.');
  const studyY=id=>42+result.studies.indexOf(id)*51;
  const themeY=id=>48+result.themes.findIndex(t=>t.id===id)*88;
  for (const e of result.edges) {
    const sy=studyY(e.study),ty=themeY(e.theme);
    board.append(svg('path',{
      d:'M 120 '+sy+' C 265 '+sy+' 435 '+ty+' 580 '+ty,
      class:'graph-edge'+(e.study===selected?' active':''),
      'data-edge':e.study+'|'+e.theme
    }));
  }
  for (const id of result.studies) {
    const y=studyY(id), active=id===selected?' selected':'';
    board.append(svg('circle',{cx:120,cy:y,r:5,class:'graph-dot'+active}));
    board.append(svg('text',{x:16,y:y+5,class:'graph-node'+active,
      'data-graph-study':id},id));
  }
  for (const t of result.themes) {
    const y=themeY(t.id);
    board.append(svg('circle',{cx:580,cy:y,r:5,class:'graph-dot'}));
    board.append(svg('text',{x:593,y:y+5,class:'graph-node',
      'data-graph-theme':t.id},t.label+' ('+t.count+')'));
  }
  $('graph-count').textContent=result.edges.length+' visible study–theme links';
  $('graph-totals').replaceChildren();
  for (const t of result.themes) {
    const line=node('span');
    const count=node('b',String(t.count));
    count.dataset.themeCount=t.id;
    line.append(count,document.createTextNode(' '+t.label));
    $('graph-totals').append(line);
  }
}

function detail(record) {
  const content=$('detail-content');
  content.replaceChildren();
  if (!record) {
    $('detail-title').textContent='No selection';
    content.append(node('p','No record matches the current filters.'));
    return;
  }
  $('detail-title').textContent=record.id;
  content.append(node('p',record.label));
  const list=node('dl');
  for (const [name,value] of [
    ['Initial release date',record.release],
    ['Plant subject / organism label',record.plant],
    ['Curated reading themes',themeText(record.tags)]
  ]) list.append(node('dt',name),node('dd',value));
  content.append(list,source(record));
}

function renderRecords() {
  const master=$('records');
  master.replaceChildren();
  $('empty').hidden=visible.length!==0;
  if (!visible.length) return;
  const table=node('table',undefined,'ledger-table');
  table.setAttribute('aria-label','Visible bibliographic records and curated themes');
  table.setAttribute('role','table');
  const head=node('thead');
  const header=node('tr',undefined,'ledger-head');
  header.setAttribute('role','row');
  for (const title of ['Record','Label / release','Plant / themes','Source']) {
    const th=node('th',title);
    th.scope='col';
    th.setAttribute('role','columnheader');
    header.append(th);
  }
  head.append(header);
  table.append(head);
  const body=node('tbody');
  for (const r of visible) {
    const row=node('tr',undefined,'record');
    row.dataset.record=r.id;
    row.setAttribute('role','row');
    const b=node('button',r.id);
    b.type='button';
    b.dataset.select=r.id;
    b.setAttribute('aria-pressed',String(r.id===selected));
    b.setAttribute('aria-label','Select '+r.id);
    b.addEventListener('click',()=>{
      selected=r.id;
      renderSelection();
      [...document.querySelectorAll('[data-select]')].find(el=>el.dataset.select===r.id)?.focus();
    });
    const id=node('td');
    id.append(b);
    const label=node('td');
    label.append(node('strong',r.label),node('small','Initial release '+r.release));
    const plant=node('td');
    plant.append(node('p',r.plant),node('small','Curated: '+themeText(r.tags)));
    const link=node('td');
    link.append(source(r));
    for (const c of [id,label,plant,link]) c.setAttribute('role','cell');
    row.append(id,label,plant,link);
    body.append(row);
  }
  table.append(body);
  master.append(table);
}

function renderSelection() {
  renderRecords();
  renderGraph();
  detail(visible.find(r=>r.id===selected));
}

function applyFilters() {
  $('filter-error').hidden=true;
  try {
    visible=filterRecords(records,{
      query:$('query').value,plant:$('plant').value,theme:$('theme').value
    });
    selected=selectVisible(visible,selected);
    $('count').textContent=visible.length+' of '+records.length+' records visible';
  } catch(error) {
    visible=[];
    selected=null;
    $('count').textContent='Search unavailable';
    $('filter-error').textContent=error.message;
    $('filter-error').hidden=false;
  }
  renderSelection();
}

function comparison() {
  const result=compare(records,$('left').value,$('right').value);
  $('jaccard').textContent=result.jaccard===null?'N/A':result.jaccard.toFixed(2);
  $('ratio').textContent=result.intersectionSize+' shared / '+result.unionSize+' union';
  for (const [id,list] of [
    ['shared',result.shared],['left-only',result.leftOnly],
    ['right-only',result.rightOnly],['union',result.union]
  ]) $(id).textContent=themeText(list);
  $('compare-live').textContent=result.left+' and '+result.right+': '+
    result.intersectionSize+' shared curated themes; '+result.unionSize+' in union.';
}

function resetFilters() {
  $('query').value='';
  $('plant').value='all';
  $('theme').value='all';
  applyFilters();
}

async function load() {
  $('loading').hidden=false;
  $('load-error').hidden=true;
  $('lab').hidden=true;
  try {
    const response=await fetch('./catalogue.json?v=e39537b72e66');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    records=validateCatalogue(await response.json());
    for (const id of ['plant','theme','left','right']) $(id).replaceChildren();
    option($('plant'),'all','All plant categories');
    option($('theme'),'all','All curated themes');
    for (const [id,label] of Object.entries(PLANTS)) option($('plant'),id,label);
    for (const [id,label] of Object.entries(THEMES)) option($('theme'),id,label);
    for (const r of records) {
      for (const id of ['left','right']) option($(id),r.id,r.id+' · '+r.label);
    }
    selected='OSD-314';
    $('left').value='OSD-314';
    $('right').value='OSD-622';
    resetFilters();
    comparison();
    $('lab').hidden=false;
  } catch {
    $('load-error').hidden=false;
  } finally {
    $('loading').hidden=true;
  }
}

$('retry').addEventListener('click',load);
$('query').addEventListener('input',applyFilters);
$('plant').addEventListener('change',applyFilters);
$('theme').addEventListener('change',applyFilters);
$('clear').addEventListener('click',resetFilters);
$('left').addEventListener('change',comparison);
$('right').addEventListener('change',comparison);
$('swap').addEventListener('click',()=>{
  const left=$('left').value;
  $('left').value=$('right').value;
  $('right').value=left;
  comparison();
});
load();
