/* BELGERY Google Sheet catalogue engine */
const SHEET_ID = "1tCFM2lEP1WcjPkLpbv6faU_A1uV0w7JRgJFRBYbhOzU";
const CSV_URLS = [
  `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=0`,
  `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`
];
const IMAGE_BASE = "assets/products/";
const WHATSAPP = "27769925371";

const fallbackProducts = [
  {id:"work-bag",name:"BELGERY Leather Work Bag",collection:"Bags",price:"Price on request",description:"Structured handmade leather work bag with stitched finish and shoulder strap.",image1:"work-bag-1.jpg",available:"YES",featured:"YES",sortOrder:"1"},
  {id:"tan-crossbody",name:"Tan Crossbody Bag",collection:"Bags",price:"Price on request",description:"Compact tan leather crossbody bag made for daily carry.",image1:"tan-crossbody-1.jpg",available:"YES",featured:"YES",sortOrder:"2"},
  {id:"waist-bag",name:"Leather Waist Bag",collection:"Bags",price:"Price on request",description:"Small-batch waist bag with brass hardware and stitched leather patch.",image1:"waist-bag-1.jpg",available:"YES",featured:"YES",sortOrder:"3"},
  {id:"brown-belt",name:"Dark Brown Leather Belt",collection:"Belts",price:"Price on request",description:"Classic dark brown belt with clean stitching and brass buckle.",image1:"dark-brown-belt-1.jpg",available:"YES",featured:"YES",sortOrder:"4"},
  {id:"laptop-sleeve",name:"Leather Laptop Sleeve",collection:"Sleeves",price:"Price on request",description:"Minimal leather sleeve with branded patch and soft structured finish.",image1:"laptop-sleeve-1.jpg",available:"YES",featured:"YES",sortOrder:"5"},
  {id:"sunglasses-case",name:"Leather Sunglasses Case",collection:"Accessories",price:"Price on request",description:"Protective leather sunglasses case with stitched edge and brass stud.",image1:"sunglasses-case-1.jpg",available:"YES",featured:"YES",sortOrder:"6"}
];

let allProducts = [];
let activeCollection = "All";

function clean(v){ return String(v ?? "").trim(); }
function yes(v){ return ["yes","y","true","1","available"].includes(clean(v).toLowerCase()); }
function no(v){ return ["no","n","false","0","sold","unavailable"].includes(clean(v).toLowerCase()); }
function slugify(str){ return clean(str).toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
function imageUrl(file){
  const f = clean(file);
  if(!f) return IMAGE_BASE + "placeholder.jpg";
  if(/^https?:\/\//i.test(f) || f.startsWith("assets/")) return f;
  return IMAGE_BASE + f;
}
function truncate(text, n=120){ const t=clean(text); return t.length>n ? t.slice(0,n-1)+"…" : t; }

async function fetchProducts(){
  for(const url of CSV_URLS){
    try{
      const res = await fetch(url, {cache:"no-store"});
      if(!res.ok) throw new Error(res.status);
      const text = await res.text();
      if(!text || text.includes("<!DOCTYPE html")) throw new Error("not csv");
      const parsed = parseCSV(text).filter(p => clean(p.name));
      if(parsed.length) return parsed;
    }catch(err){ console.warn("Sheet fetch failed:", url, err); }
  }
  return fallbackProducts;
}

function parseCSV(csvText){
  const rows = [];
  let row=[], cell="", quoted=false;
  for(let i=0;i<csvText.length;i++){
    const c=csvText[i], n=csvText[i+1];
    if(c==='"' && quoted && n==='"'){ cell+='"'; i++; }
    else if(c==='"'){ quoted=!quoted; }
    else if(c===',' && !quoted){ row.push(cell); cell=""; }
    else if((c==='\n' || c==='\r') && !quoted){
      if(c==='\r' && n==='\n') i++;
      row.push(cell); cell="";
      if(row.some(x=>clean(x)!=="")) rows.push(row);
      row=[];
    } else cell+=c;
  }
  row.push(cell); if(row.some(x=>clean(x)!=="")) rows.push(row);
  if(!rows.length) return [];
  const headers = rows.shift().map(h => clean(h));
  return rows.map(r=>{
    const o={}; headers.forEach((h,i)=>o[h]=clean(r[i])); return o;
  });
}

function normaliseProducts(products){
  return products.map((p,i)=>({
    id: clean(p.id) || slugify(p.name) || `product-${i}`,
    name: clean(p.name) || "Untitled piece",
    collection: clean(p.collection) || "Pieces",
    price: clean(p.price) || "Price on request",
    description: clean(p.description) || "Handmade BELGERY leather piece.",
    image1: clean(p.image1), image2: clean(p.image2), image3: clean(p.image3), image4: clean(p.image4),
    available: no(p.available) ? "NO" : "YES",
    featured: yes(p.featured) ? "YES" : "NO",
    sortOrder: Number(clean(p.sortOrder)) || 999
  })).filter(p=>p.available !== "NO").sort((a,b)=>a.sortOrder-b.sortOrder || a.name.localeCompare(b.name));
}

function productCard(p){
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi BELGERY, I am interested in ${p.name}.`)}`;
  return `<article class="product-card reveal" data-collection="${escapeAttr(p.collection)}">
    <div class="image-wrap"><img src="${imageUrl(p.image1)}" alt="${escapeAttr(p.name)}" loading="lazy" onerror="this.src='assets/products/placeholder.jpg'"></div>
    <div class="meta"><span>${escapeHtml(p.collection)}</span><span>${p.available === "NO" ? "Unavailable" : "Available"}</span></div>
    <h3>${escapeHtml(p.name)}</h3>
    <p>${escapeHtml(truncate(p.description, 104))}</p>
    <div class="price">${escapeHtml(p.price)}</div>
    <div class="card-actions"><a class="mini-btn" href="products.html#${slugify(p.id)}">View Details</a><a class="mini-btn light" href="${wa}">Enquire</a></div>
  </article>`;
}

function collectionTile(name, products, index=0){
  const first = products.find(p=>p.collection===name) || products[0] || fallbackProducts[0];
  const count = products.filter(p=>p.collection===name).length;
  return `<a id="${slugify(name)}" class="collection-group reveal" href="products.html?collection=${encodeURIComponent(name)}">
    <img src="${imageUrl(first.image1)}" alt="${escapeAttr(name)} collection" onerror="this.src='assets/products/placeholder.jpg'">
    <div class="collection-group-content">
      <p class="kicker">${String(index+1).padStart(2,'0')} · ${count} piece${count===1?'':'s'}</p>
      <h2>${escapeHtml(name)}</h2>
      <p>Explore the ${escapeHtml(name.toLowerCase())} collection. This category was generated directly from the Google Sheet collection column.</p>
    </div>
  </a>`;
}

function renderHome(products){
  const featured = products.filter(p=>p.featured==="YES").slice(0,4);
  const target = document.querySelector('#featuredGrid');
  if(target) target.innerHTML = (featured.length?featured:products.slice(0,4)).map(productCard).join('') || `<p class="load-note">No featured products yet. Set featured to YES in your Google Sheet.</p>`;

  const collections = uniqueCollections(products);
  const ribbon = document.querySelector('#homeCollectionRibbon');
  if(ribbon && collections.length){
    ribbon.innerHTML = collections.map(c=>{
      const p = products.find(x=>x.collection===c);
      return `<a class="ribbon-item" href="collections.html#${slugify(c)}"><img src="${imageUrl(p?.image1)}" alt="${escapeAttr(c)}"><span>${escapeHtml(c)}</span></a>`;
    }).join('');
  }
  const preview = document.querySelector('#homeCollectionPreview');
  if(preview && collections.length){
    preview.innerHTML = collections.slice(0,3).map((c,i)=>{
      const p = products.find(x=>x.collection===c) || products[i];
      return `<a class="collection-tile ${i===0?'tall':''}" href="collections.html#${slugify(c)}"><img src="${imageUrl(p?.image1)}" alt="${escapeAttr(c)}"><span>${escapeHtml(c)}</span></a>`;
    }).join('');
  }
}

function renderProductsPage(products){
  const grid = document.querySelector('#productsGrid');
  const filters = document.querySelector('#collectionFilters');
  if(!grid) return;
  const collections = ["All", ...uniqueCollections(products)];
  const urlCollection = new URLSearchParams(location.search).get('collection');
  if(urlCollection) activeCollection = urlCollection;
  if(filters){
    filters.innerHTML = collections.map(c=>`<button class="filter-btn ${c===activeCollection?'active':''}" data-collection="${escapeAttr(c)}">${escapeHtml(c)}</button>`).join('');
    filters.querySelectorAll('.filter-btn').forEach(btn=>btn.addEventListener('click',()=>{
      activeCollection = btn.dataset.collection;
      filters.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      renderGrid(grid, products);
    }));
  }
  renderGrid(grid, products);
}
function renderGrid(grid, products){
  const list = activeCollection==='All' ? products : products.filter(p=>p.collection===activeCollection);
  grid.innerHTML = list.map(productCard).join('') || `<p class="load-note">No products found for this collection.</p>`;
  observeReveals();
}
function renderCollectionsPage(products){
  const grid = document.querySelector('#collectionGrid');
  if(!grid) return;
  const collections = uniqueCollections(products);
  grid.innerHTML = collections.map((c,i)=>collectionTile(c, products, i)).join('') || `<p class="load-note">No collections found. Add products to the Google Sheet.</p>`;
}
function uniqueCollections(products){ return [...new Set(products.map(p=>p.collection).filter(Boolean))]; }
function escapeHtml(s){ return clean(s).replace(/[&<>'"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[m])); }
function escapeAttr(s){ return escapeHtml(s); }

function liquidMouse(){
  document.querySelectorAll('[data-glass], .glass-button, .product-card, .collection-tile').forEach(el=>{
    el.addEventListener('pointermove', e=>{
      const r=el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX-r.left}px`);
      el.style.setProperty('--my', `${e.clientY-r.top}px`);
    });
  });
}
function observeReveals(){
  const items = document.querySelectorAll('.reveal:not(.is-visible)');
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{ if(entry.isIntersecting){ entry.target.classList.add('is-visible'); obs.unobserve(entry.target); } });
  }, {threshold:.12});
  items.forEach(item=>obs.observe(item));
}

async function init(){
  liquidMouse();
  allProducts = normaliseProducts(await fetchProducts());
  renderHome(allProducts);
  renderProductsPage(allProducts);
  renderCollectionsPage(allProducts);
  observeReveals();
}
init();
