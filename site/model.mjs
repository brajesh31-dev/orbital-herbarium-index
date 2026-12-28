export const THEMES = {
  foliage:'Foliage / leafy crop',
  early:'Seed / seedling',
  light:'Light topic',
  gravity:'Gravity topic',
  'root-shoot':'Root / shoot'
};
export const PLANTS = {
  mizuna:'Mizuna',lettuce:'Lettuce',rocket:'Salad rocket',
  arabidopsis:'Arabidopsis',grass:'Brachypodium',wheat:'Wheat'
};
export const MAX_QUERY = 80;

export function sourceUrl(id) {
  if (typeof id!=='string'||!/^OSD-[1-9]\d{0,4}$/.test(id)) {
    throw new Error('Invalid OSDR identifier.');
  }
  return 'https://osdr.nasa.gov/bio/repo/data/studies/'+id;
}

function validDate(value) {
  if (typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const t=new Date(value+'T00:00:00Z');
  return Number.isFinite(t.valueOf())&&t.toISOString().slice(0,10)===value;
}

export function validateCatalogue(data) {
  if (!data||!Array.isArray(data.records)||data.records.length!==8) {
    throw new Error('Expected eight curated catalogue records.');
  }
  const ids=new Set();
  for (const r of data.records) {
    if (!r||typeof r.label!=='string'||!r.label.trim()||r.label.length>100||
        typeof r.plant!=='string'||!r.plant.trim()||r.plant.length>100||
        !validDate(r.release)||!Object.hasOwn(PLANTS,r.plantKey)||
        !Array.isArray(r.tags)||!r.tags.length||r.tags.length>5||
        new Set(r.tags).size!==r.tags.length||!r.tags.every(t=>Object.hasOwn(THEMES,t))) {
      throw new Error('Malformed catalogue record.');
    }
    sourceUrl(r.id);
    if (ids.has(r.id)) throw new Error('Duplicate catalogue identifier.');
    ids.add(r.id);
  }
  return data.records;
}

export function tokens(query) {
  if (typeof query!=='string'||query.length>MAX_QUERY) throw new Error('Search is limited to 80 characters.');
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

export function filterRecords(records,{query='',theme='all',plant='all'}={}) {
  if (theme!=='all'&&!Object.hasOwn(THEMES,theme)) throw new Error('Unknown theme.');
  if (plant!=='all'&&!Object.hasOwn(PLANTS,plant)) throw new Error('Unknown plant category.');
  const words=tokens(query);
  return records.filter(r=>{
    if (theme!=='all'&&!r.tags.includes(theme)) return false;
    if (plant!=='all'&&r.plantKey!==plant) return false;
    const text=[r.id,r.label,r.release,r.plant,PLANTS[r.plantKey],
      ...r.tags,...r.tags.map(t=>THEMES[t])].join(' ').toLowerCase();
    const terms=text.split(/[^\p{L}\p{N}-]+/u).filter(Boolean);
    return words.every(w=>terms.some(term=>term.startsWith(w)));
  });
}

export function graph(records) {
  const themes=Object.keys(THEMES).map(id=>({
    id,label:THEMES[id],count:records.filter(r=>r.tags.includes(id)).length
  }));
  const edges=records.flatMap(r=>themes.filter(t=>r.tags.includes(t.id)).map(t=>({
    study:r.id,theme:t.id
  })));
  return {studies:records.map(r=>r.id),themes,edges};
}

export function compare(records,leftId,rightId) {
  const left=records.find(r=>r.id===leftId);
  const right=records.find(r=>r.id===rightId);
  if (!left||!right) throw new Error('Choose two catalogue records.');
  const order=Object.keys(THEMES);
  const shared=order.filter(t=>left.tags.includes(t)&&right.tags.includes(t));
  const union=order.filter(t=>left.tags.includes(t)||right.tags.includes(t));
  const leftOnly=order.filter(t=>left.tags.includes(t)&&!right.tags.includes(t));
  const rightOnly=order.filter(t=>right.tags.includes(t)&&!left.tags.includes(t));
  return {
    left:left.id,right:right.id,shared,union,leftOnly,rightOnly,
    intersectionSize:shared.length,unionSize:union.length,
    jaccard:union.length?shared.length/union.length:null
  };
}

export function selectVisible(records,selectedId) {
  return records.some(r=>r.id===selectedId)?selectedId:records[0]?.id??null;
}
