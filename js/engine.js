/* SHAHEEN TV STORE — Professional Category UI v3.0 engine.
   Categories: 🌐 Website (projects/website/)
               💻 Code & ZIP Files (projects/code-zip/)
               📱 App & APK (projects/app-apk/)
   Settings settings/settings.js se aati hain.
   Is file ko chherne ki zaroorat nahi. */
var products = [];
var whatsapp = '';
var siteSettings = {};
var pendingProduct = null;
var detailProduct = null;
var activeFilter = 'all';
var activeCategory = 'all';
var favorites = loadFavorites();

var ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z"></path></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2.5"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8z"></path></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.6"></circle><circle cx="17.5" cy="5.5" r="2.6"></circle><circle cx="17.5" cy="18.5" r="2.6"></circle><path d="m8.4 10.8 6.7-4M8.4 13.2l6.7 4"></path></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>'
};

function esc(s){
  return String(s||'').replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function toast(msg){
  var t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(function(){ t.classList.remove('show'); }, 3400);
}
function loadFavorites(){
  try {
    var raw = localStorage.getItem('shaheen-store-favorites');
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch(e){ return []; }
}
function saveFavorites(){
  try { localStorage.setItem('shaheen-store-favorites', JSON.stringify(favorites)); } catch(e){}
}
function isFavorite(id){ return favorites.indexOf(id) !== -1; }

/* === CRYPTO HELPERS START === */
function b64ToBytes(b64){
  var bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function bytesToB64(bytes){
  var bin = '';
  bytes.forEach(function(b){ bin += String.fromCharCode(b); });
  return btoa(bin);
}
async function deriveAesKey(password, saltB64){
  var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt:b64ToBytes(saltB64), iterations:120000, hash:'SHA-256'},
    base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
async function encryptLink(link, password){
  var salt = crypto.getRandomValues(new Uint8Array(16));
  var iv = crypto.getRandomValues(new Uint8Array(12));
  var key = await deriveAesKey(password, bytesToB64(salt));
  var cipher = await crypto.subtle.encrypt({name:'AES-GCM', iv:iv}, key, new TextEncoder().encode(link));
  return {salt:bytesToB64(salt), iv:bytesToB64(iv), data:bytesToB64(new Uint8Array(cipher))};
}
async function decryptLink(locked, password){
  var key = await deriveAesKey(password, locked.salt);
  var plain = await crypto.subtle.decrypt({name:'AES-GCM', iv:b64ToBytes(locked.iv)}, key, b64ToBytes(locked.data));
  return new TextDecoder().decode(plain);
}
async function hashAdminPassword(password, saltB64){
  var salt = saltB64 ? b64ToBytes(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  var bits = await crypto.subtle.deriveBits(
    {name:'PBKDF2', salt:salt, iterations:120000, hash:'SHA-256'}, base, 256);
  return {salt:bytesToB64(salt), hash:bytesToB64(new Uint8Array(bits))};
}
/* === CRYPTO HELPERS END === */

/* ============================================================
   CATEGORIES — sirf 3 categories hain, har ek ka alag folder:
     "website"  🌐 Website          -> projects/website/
     "code-zip" 💻 Code & ZIP Files -> projects/code-zip/
     "app-apk"  📱 App & APK        -> projects/app-apk/
   Product file mein category: "website" / "code-zip" / "app-apk"
   likha hota hai. Na likha ho to naam/link se andaza lag jata hai.
   ============================================================ */
var CATEGORIES = {
  'website':  {label:'Website',          icon:'🌐', button:'Open Website',   premiumButton:'Unlock Website',   access:'Ek click mein website open',      aliases:'website web site live tool online'},
  'code-zip': {label:'Code & ZIP Files', icon:'💻', button:'Download Code',  premiumButton:'Unlock & Download', access:'Code / ZIP file download',       aliases:'code zip source file template script bot download'},
  'app-apk':  {label:'App & APK',        icon:'📱', button:'Download APK',   premiumButton:'Unlock APK',        access:'Android app / APK download',      aliases:'app apk android mobile application download'}
};
function categoryKeyOf(p){
  var c = String(p.category || '').toLowerCase().trim();
  if (CATEGORIES[c]) return c;
  if (/code|zip|source|script|template/.test(c)) return 'code-zip';
  if (/app|apk|android/.test(c)) return 'app-apk';
  if (/web|site/.test(c)) return 'website';
  var text = ((p.name || '') + ' ' + (p.info || '') + ' ' + (p.link || '')).toLowerCase();
  if (/\.apk|mediafire.*apk|android app|streaming app|entertainment app/.test(text)) return 'app-apk';
  if (/\.zip|source code|zip file|whatsapp bot|portfolio.*template/.test(text)) return 'code-zip';
  return 'website';
}
function categoryOf(p){
  var cat = CATEGORIES[categoryKeyOf(p)];
  return cat.icon + ' ' + cat.label;
}
function fallbackImage(p){
  return 'https://picsum.photos/seed/' + encodeURIComponent(p.id) + '/900/560';
}
function brandHtml(name){
  var safe = esc(name);
  if (/ TV /.test(' ' + name + ' ')) return safe.replace(' TV ', ' <span>TV</span> ');
  return safe;
}
function applySettings(s){
  siteSettings = s || {};
  var name = siteSettings.siteName || 'SHAHEEN TV STORE';
  document.title = name + ' — Free & Premium Products';
  document.getElementById('brandName').innerHTML = brandHtml(name);
  document.getElementById('footerBrand').textContent = name;
  document.getElementById('brandSub').textContent = siteSettings.footerText || 'by Shaheen TV Developers';
  if (siteSettings.logoImage){
    document.querySelectorAll('.logo-img').forEach(function(img){ img.src = siteSettings.logoImage; });
  }
  var color = siteSettings.accentColor || '#e50914';
  document.documentElement.style.setProperty('--red', color);
  /* Theme: visitor ki saved choice sab se pehle, warna settings wali */
  var saved = null;
  try { saved = localStorage.getItem('shaheen-store-theme'); } catch(e){}
  var theme = (saved === 'light' || saved === 'dark') ? saved : (siteSettings.theme === 'light' ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', theme);
  var links = siteSettings.links || [];
  document.getElementById('customFooterLinks').innerHTML = links.map(function(x){
    return '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.label) + '</a>';
  }).join('');
  /* WhatsApp Channel wale saare buttons settings ke link par le jao */
  var channel = null;
  links.forEach(function(x){ if (/whatsapp\.com\/channel/.test(x.url || '')) channel = x.url; });
  if (channel){
    document.querySelectorAll('.channel-link').forEach(function(a){ a.href = channel; });
  }
}
function loadProducts(){
  products = (window.PROJECTS || []).map(function(p, i){
    var copy = Object.assign({}, p);
    if (!copy.id) copy.id = 'p' + (i + 1);
    copy._index = i;
    return copy;
  });
  siteSettings = (window.SETTINGS || {});
  whatsapp = siteSettings.whatsapp || '';
  applySettings(siteSettings);
  updateStats();
  render();
  openFromHash();
}
function setCount(id, n){
  var el = document.getElementById(id);
  if (el) el.textContent = n;
}
function updateStats(){
  var free = products.filter(function(p){ return p.type !== 'premium'; }).length;
  var premium = products.length - free;
  var byCat = {'website':0, 'code-zip':0, 'app-apk':0};
  products.forEach(function(p){ byCat[categoryKeyOf(p)]++; });
  setCount('countAll', products.length);
  setCount('catCountAll', products.length);
  setCount('countWebsite', byCat['website']);
  setCount('catCountWebsite', byCat['website']);
  setCount('countCode', byCat['code-zip']);
  setCount('catCountCode', byCat['code-zip']);
  setCount('countApp', byCat['app-apk']);
  setCount('catCountApp', byCat['app-apk']);
  setCount('countFree', free);
  setCount('countPremium', premium);
  setCount('countFav', favorites.filter(function(id){
    return products.some(function(p){ return p.id === id; });
  }).length);
}

/* ---------- Search / filter / sort ---------- */
function focusSearch(){
  document.getElementById('products').scrollIntoView({behavior:'smooth'});
  setTimeout(function(){ document.getElementById('searchInput').focus({preventScroll:true}); }, 420);
}
function toggleSearch(){ focusSearch(); }
function openSearch(){ focusSearch(); }
function closeSearch(){ clearSearch(); }
function clearSearch(){
  var input = document.getElementById('searchInput');
  if (input.value){
    input.value = '';
    document.getElementById('clearSearchBtn').style.display = 'none';
    render();
  }
}
function onSearchInput(){
  document.getElementById('clearSearchBtn').style.display =
    document.getElementById('searchInput').value ? 'block' : 'none';
  render();
}
function setFilter(filter, scroll){
  activeFilter = filter;
  document.querySelectorAll('[data-action="filter"]').forEach(function(el){
    el.classList.toggle('is-active', el.getAttribute('data-filter') === filter);
  });
  render();
  if (scroll) document.getElementById('products').scrollIntoView({behavior:'smooth'});
}
function setCategory(category, scroll){
  activeCategory = CATEGORIES[category] ? category : 'all';
  document.querySelectorAll('[data-action="category"]').forEach(function(el){
    el.classList.toggle('is-active', el.getAttribute('data-category') === activeCategory);
  });
  var title = document.getElementById('sectionTitle');
  var kicker = document.getElementById('sectionKicker');
  if (activeCategory === 'all'){
    if (title) title.textContent = 'All Products';
    if (kicker) kicker.textContent = 'Explore';
  } else {
    var cat = CATEGORIES[activeCategory];
    if (title) title.textContent = cat.icon + ' ' + cat.label;
    if (kicker) kicker.textContent = 'Category';
  }
  render();
  if (scroll) document.getElementById('products').scrollIntoView({behavior:'smooth'});
}
function goHome(event){
  if (event) event.preventDefault();
  clearSearch();
  setFilter('all', false);
  setCategory('all', false);
  window.scrollTo({top:0, behavior:'smooth'});
}
function visibleProducts(){
  var q = document.getElementById('searchInput').value.trim().toLowerCase();
  var list = products.filter(function(p){
    if (activeCategory !== 'all' && categoryKeyOf(p) !== activeCategory) return false;
    if (activeFilter === 'free' && p.type === 'premium') return false;
    if (activeFilter === 'premium' && p.type !== 'premium') return false;
    if (activeFilter === 'favorites' && !isFavorite(p.id)) return false;
    if (!q) return true;
    var cat = CATEGORIES[categoryKeyOf(p)];
    var hay = (p.name + ' ' + (p.info || '') + ' ' + p.type + ' ' + (p.price || '') + ' ' + cat.label + ' ' + cat.aliases).toLowerCase();
    return q.split(/\s+/).every(function(word){ return hay.indexOf(word) !== -1; });
  });
  list.sort(function(a,b){ return (!!b.featured) - (!!a.featured) || a._index - b._index; });
  return list;
}
function openButtonHtml(p){
  var cat = CATEGORIES[categoryKeyOf(p)];
  if (p.type === 'premium'){
    return '<button type="button" class="open-btn premium-b" data-action="unlock" data-id="' + esc(p.id) + '">'
      + ICONS.lock + ' ' + esc(cat.premiumButton) + '</button>';
  }
  return '<a class="open-btn free-b cat-b-' + categoryKeyOf(p) + '" href="' + esc(p.link || '#') + '" target="_blank" rel="noopener">'
    + ICONS.play + ' ' + esc(cat.button) + '</a>';
}
function render(){
  var list = visibleProducts();
  var grid = document.getElementById('grid');
  var q = document.getElementById('searchInput').value.trim();
  document.getElementById('resultCount').textContent = list.length === products.length
    ? products.length + ' products available'
    : list.length + ' of ' + products.length + ' products';
  if (!list.length){
    var catEmpty = !q && activeCategory !== 'all' && activeFilter === 'all'
      && !products.some(function(p){ return categoryKeyOf(p) === activeCategory; });
    var msg = activeFilter === 'favorites' && !q
      ? 'Abhi koi favorite nahi hai. Kisi product par dil (♥) dabayein, wo yahan aa jayega.'
      : (q ? '“' + esc(q) + '” ke liye kuch nahi mila. Naam dobara likh kar dekhein.'
      : (catEmpty ? CATEGORIES[activeCategory].icon + ' ' + CATEGORIES[activeCategory].label + ' jald aa rahi hain. Updates ke liye WhatsApp Channel join karein.'
      : 'Is filter mein abhi koi product nahi hai.'));
    grid.innerHTML = '<div class="empty"><span class="empty-icon">' + (catEmpty ? CATEGORIES[activeCategory].icon : '🔍') + '</span><h3>' + (catEmpty ? 'Jald Aa Raha Hai' : 'Koi product nahi mila') + '</h3>'
      + msg + '<br><button type="button" class="btn btn-primary" data-action="reset">Saare Products Dekhein</button></div>';
    return;
  }
  grid.innerHTML = list.map(function(p, i){
    var premium = p.type === 'premium';
    var fav = isFavorite(p.id);
    var priceHtml = premium
      ? '<div class="price">' + esc(p.price || 'Premium') + '<small>Premium Access</small></div>'
      : '<div class="price free-p">FREE<small>Direct Access</small></div>';
    return '<article class="card" style="--d:' + Math.min(i, 8) + '">'
      + '<button type="button" class="thumb" data-action="detail" data-id="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' ki detail dekhein">'
      + '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.src=\'' + fallbackImage(p) + '\'">'
      + '<span class="thumb-shine"></span>'
      + '<span class="badge ' + (premium ? 'premium' : 'free') + '">' + (premium ? 'PREMIUM' : 'FREE') + '</span>'
      + '<span class="category-chip cat-chip-' + categoryKeyOf(p) + '">' + esc(categoryOf(p)) + '</span>'
      + '</button>'
      + '<button type="button" class="fav-btn' + (fav ? ' is-fav' : '') + '" data-action="fav" data-id="' + esc(p.id) + '" aria-label="Favorite" aria-pressed="' + fav + '">' + ICONS.heart + '</button>'
      + '<div class="body">'
      + '<div class="card-meta"><span class="meta-cat-' + categoryKeyOf(p) + '">' + esc(categoryOf(p)) + '</span><span class="dot"></span>'
      + '<span class="' + (premium ? 'meta-premium' : 'meta-free') + '">' + (premium ? 'Premium' : 'Free') + '</span>'
      + (p.version ? '<span class="dot"></span><span>v' + esc(p.version) + '</span>' : '')
      + '</div>'
      + '<h3><button type="button" class="title-btn" data-action="detail" data-id="' + esc(p.id) + '">' + esc(p.name) + '</button></h3>'
      + '<p>' + esc(p.info) + '</p>'
      + '<div class="price-row">' + priceHtml
      + '<button type="button" class="share-btn" data-action="share" data-id="' + esc(p.id) + '" aria-label="Share karein" title="Share karein">' + ICONS.share + '</button></div>'
      + openButtonHtml(p)
      + '</div></article>';
  }).join('');
}

/* ---------- Favorites / share / detail ---------- */
function toggleFavorite(id){
  var p = products.find(function(x){ return x.id === id; });
  if (isFavorite(id)){
    favorites = favorites.filter(function(x){ return x !== id; });
    toast('Favorite se hata diya');
  } else {
    favorites.push(id);
    toast('♥ Favorite mein add ho gaya' + (p ? ': ' + p.name : ''));
  }
  saveFavorites();
  updateStats();
  render();
  if (detailProduct && detailProduct.id === id) fillDetailActions(detailProduct);
}
async function shareProduct(id){
  var p = products.find(function(x){ return x.id === id; });
  if (!p) return;
  var url = location.origin + location.pathname + '#product-' + p.id;
  var data = {title: p.name, text: p.name + ' — SHAHEEN TV STORE par dekhein', url: url};
  try {
    if (navigator.share){ await navigator.share(data); return; }
    throw new Error('no-share');
  } catch(e){
    if (e && e.name === 'AbortError') return;
    try {
      await navigator.clipboard.writeText(url);
      toast('🔗 Product link copy ho gaya');
    } catch(err){
      toast('Link: ' + url);
    }
  }
}
function fillDetailActions(p){
  var fav = isFavorite(p.id);
  document.getElementById('detailActions').innerHTML = openButtonHtml(p)
    + '<button type="button" class="fav-inline' + (fav ? ' is-fav' : '') + '" data-action="fav" data-id="' + esc(p.id) + '" aria-label="Favorite" aria-pressed="' + fav + '">' + ICONS.heart + '</button>'
    + '<button type="button" class="share-btn" data-action="share" data-id="' + esc(p.id) + '" aria-label="Share karein" title="Share karein">' + ICONS.share + '</button>';
}
function openDetail(id){
  var p = products.find(function(x){ return x.id === id; });
  if (!p) return;
  detailProduct = p;
  var premium = p.type === 'premium';
  var img = document.getElementById('detailImage');
  img.src = p.image || fallbackImage(p);
  img.alt = p.name;
  img.onerror = function(){ img.onerror = null; img.src = fallbackImage(p); };
  var badge = document.getElementById('detailBadge');
  badge.className = 'badge ' + (premium ? 'premium' : 'free');
  badge.textContent = premium ? 'PREMIUM' : 'FREE';
  var detailCat = document.getElementById('detailCategory');
  detailCat.textContent = categoryOf(p);
  detailCat.className = 'detail-category cat-chip-' + categoryKeyOf(p);
  document.getElementById('detailTitle').textContent = p.name;
  document.getElementById('detailInfo').textContent = p.info || '';
  var price = document.getElementById('detailPrice');
  price.className = 'price' + (premium ? '' : ' free-p');
  price.innerHTML = premium
    ? esc(p.price || 'Premium') + '<small>Premium Access</small>'
    : 'FREE<small>Direct Access</small>';
  document.getElementById('detailAccess').textContent = premium
    ? 'Password ke baad secure unlock'
    : CATEGORIES[categoryKeyOf(p)].access;
  fillDetailActions(p);
  document.getElementById('detailModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function openFromHash(){
  var match = location.hash.match(/^#product-(.+)$/);
  if (match) openDetail(decodeURIComponent(match[1]));
}

/* ---------- Premium unlock (purana secure flow, bilkul same) ---------- */
function openProduct(id){
  var p = products.find(function(x){ return x.id === id; });
  if (!p) return;
  pendingProduct = p;
  document.getElementById('passTitle').textContent = p.name;
  document.getElementById('passInput').value = '';
  document.getElementById('passInput').type = 'password';
  document.getElementById('passErr').textContent = '';
  document.getElementById('buyBtn').style.display = whatsapp ? 'block' : 'none';
  closeModal('detailModal');
  document.getElementById('passModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(function(){ document.getElementById('passInput').focus(); }, 150);
}
async function checkPassword(){
  if (!pendingProduct) return;
  var val = document.getElementById('passInput').value;
  if (!val){ document.getElementById('passErr').textContent = 'Password likhein.'; return; }
  if (!window.crypto || !crypto.subtle){
    document.getElementById('passErr').textContent = '⚠️ Ye page HTTPS par kholein, phir password chalega.';
    return;
  }
  var btn = document.getElementById('unlockBtn');
  btn.disabled = true; btn.textContent = 'Check ho raha hai…';
  var win = window.open('about:blank', '_blank');
  try {
    var url;
    if (pendingProduct.link && pendingProduct.password){
      /* sirf draft preview mein hota hai */
      if (val !== pendingProduct.password) throw new Error('wrong');
      url = pendingProduct.link;
    } else if (pendingProduct.locked){
      url = await decryptLink(pendingProduct.locked, val);
    } else {
      throw new Error('wrong');
    }
    pendingProduct = null;
    closeModal('passModal');
    toast('✅ Password sahi hai! Site open ho rahi hai...');
    if (win) win.location.href = url;
    else window.location.href = url;
  } catch(e){
    if (win) win.close();
    document.getElementById('passErr').textContent = '❌ Ghalat password! Dobara koshish karein.';
    var box = document.getElementById('passBox');
    box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    document.getElementById('passInput').select();
  } finally {
    btn.disabled = false; btn.textContent = 'Unlock & Open';
  }
}
function buyOnWhatsapp(){
  if (!pendingProduct || !whatsapp) return;
  var text = 'Assalam o Alaikum! Mujhe "' + pendingProduct.name + '"'
    + (pendingProduct.price ? ' (' + pendingProduct.price + ')' : '')
    + ' ka premium password kharidna hai.';
  window.open('https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
}
function togglePass(){
  var i = document.getElementById('passInput');
  i.type = i.type === 'password' ? 'text' : 'password';
}
function closeModal(id){
  document.getElementById(id).classList.remove('open');
  if (id === 'passModal') pendingProduct = null;
  if (id === 'detailModal') detailProduct = null;
  if (!document.querySelector('.modal-bg.open')) document.body.style.overflow = '';
}

/* ---------- Theme ---------- */
function toggleTheme(){
  var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('shaheen-store-theme', next); } catch(e){}
  toast(next === 'light' ? '☀️ Light mode on' : '🌙 Dark mode on');
}

/* ---------- Global clicks / keys / scroll ---------- */
document.addEventListener('click', function(e){
  var el = e.target.closest ? e.target.closest('[data-action]') : null;
  if (!el) return;
  var action = el.getAttribute('data-action');
  var id = el.getAttribute('data-id');
  if (action === 'category') setCategory(el.getAttribute('data-category'), true);
  else if (action === 'filter') setFilter(el.getAttribute('data-filter'), true);
  else if (action === 'detail') openDetail(id);
  else if (action === 'unlock') openProduct(id);
  else if (action === 'fav') toggleFavorite(id);
  else if (action === 'share') shareProduct(id);
  else if (action === 'reset'){ clearSearch(); setFilter('all', false); setCategory('all', false); }
});
document.querySelectorAll('.modal-bg').forEach(function(bg){
  bg.addEventListener('click', function(e){ if (e.target === bg) closeModal(bg.id); });
});
document.addEventListener('keydown', function(e){
  if (e.key === 'Escape'){
    closeModal('passModal');
    closeModal('detailModal');
  }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
    e.preventDefault();
    focusSearch();
  }
});
var ticking = false;
window.addEventListener('scroll', function(){
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(function(){
    var y = window.scrollY || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById('scrollProgress').style.width = (max > 0 ? (y / max * 100) : 0) + '%';
    document.getElementById('siteHeader').classList.toggle('scrolled', y > 12);
    document.getElementById('backTop').classList.toggle('show', y > 650);
    ticking = false;
  });
}, {passive:true});
if ('IntersectionObserver' in window){
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting){
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .12});
  document.querySelectorAll('.reveal').forEach(function(el){ observer.observe(el); });
} else {
  document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('in'); });
}
document.getElementById('year').textContent = new Date().getFullYear();

loadProducts();
