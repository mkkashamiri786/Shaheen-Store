/* SHAHEEN TV STORE — design engine.
   Projects projects/ folder se, settings settings/settings.js se aati hain.
   Is file ko chherne ki zaroorat nahi. */
var products = [];
var whatsapp = '';
var siteSettings = {};
var pendingProduct = null;
function esc(s){
  return String(s||'').replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function toast(msg){
  var t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(function(){ t.classList.remove('show'); }, 3400);
}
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
function applySettings(s){
  siteSettings = s || {};
  var name = siteSettings.siteName || 'SHAHEEN TV STORE';
  document.title = name;
  document.getElementById('brandName').textContent = name;
  document.getElementById('footerBrand').textContent = name;
  document.getElementById('brandSub').textContent = siteSettings.footerText || 'by Shaheen TV Developers';
  var color = siteSettings.accentColor || '#e50914';
  document.documentElement.style.setProperty('--red', color);
  if (siteSettings.theme === 'light'){
    document.documentElement.style.setProperty('--bg','#f4f5f8');
    document.documentElement.style.setProperty('--card','#ffffff');
    document.documentElement.style.setProperty('--card2','#eef0f5');
    document.documentElement.style.setProperty('--text','#171923');
    document.documentElement.style.setProperty('--muted','#626879');
    document.documentElement.style.setProperty('--border','#d9dce5');
    document.body.style.color = '#171923';
  }
  var links = siteSettings.links || [];
  document.getElementById('customFooterLinks').innerHTML = links.map(function(x){
    return '<a href="' + esc(x.url) + '" target="_blank" rel="noopener" style="color:var(--red);font-weight:700">' + esc(x.label) + '</a>';
  }).join('');
}
function loadProducts(){
  products = (window.PROJECTS || []).map(function(p, i){
    var copy = Object.assign({}, p);
    if (!copy.id) copy.id = 'p' + (i + 1);
    return copy;
  });
  siteSettings = (window.SETTINGS || {});
  whatsapp = siteSettings.whatsapp || '';
  applySettings(siteSettings);
  render();
}
function toggleSearch(){
  if (document.getElementById('searchBar').classList.contains('open')) closeSearch();
  else openSearch();
}
function openSearch(){
  document.getElementById('searchBar').classList.add('open');
  var btn = document.getElementById('searchToggle');
  btn.classList.add('active'); btn.setAttribute('aria-expanded','true');
  setTimeout(function(){ document.getElementById('searchInput').focus(); }, 80);
}
function closeSearch(){
  document.getElementById('searchBar').classList.remove('open');
  var btn = document.getElementById('searchToggle');
  btn.classList.remove('active'); btn.setAttribute('aria-expanded','false');
  var input = document.getElementById('searchInput');
  if (input.value){ input.value = ''; document.getElementById('clearSearchBtn').style.display = 'none'; render(); }
}
function clearSearch(){
  var input = document.getElementById('searchInput');
  input.value = '';
  document.getElementById('clearSearchBtn').style.display = 'none';
  render(); input.focus();
}
function onSearchInput(){
  document.getElementById('clearSearchBtn').style.display =
    document.getElementById('searchInput').value ? 'block' : 'none';
  render();
}
function render(){
  var q = document.getElementById('searchInput').value.trim().toLowerCase();
  var list = products.filter(function(p){
    if (!q) return true;
    return (p.name + ' ' + (p.info||'') + ' ' + p.type + ' ' + (p.price || '')).toLowerCase().indexOf(q) !== -1;
  });
  var grid = document.getElementById('grid');
  if (!list.length){
    grid.innerHTML = '<div class="empty">😕 Koi product nahi mila.'
      + (q ? '<br>“' + esc(q) + '” ke liye kuch nahi mila, naam dobara likh kar dekhein.' : '')
      + '</div>';
    return;
  }
  grid.innerHTML = list.map(function(p){
    var premium = p.type === 'premium';
    var priceHtml = premium
      ? '<div class="price">' + esc(p.price || 'Premium') + ' <small>👑 Premium</small></div>'
      : '<div class="price free-p">FREE</div>';
    var btn = premium
      ? '<button class="open-btn premium-b" onclick="openProduct(\'' + p.id + '\')">🔒 Unlock</button>'
      : '<a class="open-btn free-b" style="display:block;text-align:center;text-decoration:none" href="' + esc(p.link || '#') + '" target="_blank" rel="noopener">▶ Open Karein</a>';
    return '<article class="card">'
      + '<div class="thumb"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.src=\'https://picsum.photos/seed/' + p.id + '/900/560\'">'
      + '<span class="badge ' + (premium ? 'premium' : 'free') + '">' + (premium ? '👑 PREMIUM' : 'FREE') + '</span>'
      + (premium ? '<span class="lock">🔐</span>' : '')
      + '</div><div class="body"><h3>' + esc(p.name) + '</h3><p>' + esc(p.info) + '</p>'
      + priceHtml + btn + '</div></article>';
  }).join('');
}
function openProduct(id){
  var p = products.find(function(x){ return x.id === id; });
  if (!p) return;
  pendingProduct = p;
  document.getElementById('passTitle').textContent = p.name;
  document.getElementById('passInput').value = '';
  document.getElementById('passInput').type = 'password';
  document.getElementById('passErr').textContent = '';
  document.getElementById('buyBtn').style.display = whatsapp ? 'block' : 'none';
  document.getElementById('passModal').classList.add('open');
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
  btn.disabled = true; btn.textContent = '⏳ Check ho raha hai...';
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
    btn.disabled = false; btn.textContent = '🔓 Unlock & Open';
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
}
document.querySelectorAll('.modal-bg').forEach(function(bg){
  bg.addEventListener('click', function(e){ if (e.target === bg) closeModal(bg.id); });
});
document.getElementById('year').textContent = new Date().getFullYear();
function showLockTool(){
  document.getElementById('lockTool').style.display = 'block';
  document.getElementById('lockTool').scrollIntoView({behavior:'smooth'});
}
function hideLockTool(){
  document.getElementById('lockTool').style.display = 'none';
  if (location.hash === '#lock') history.replaceState(null, '', location.pathname + location.search);
}
async function makeLocked(){
  var link = document.getElementById('lockLink').value.trim();
  var pass = document.getElementById('lockPass').value;
  var out = document.getElementById('lockOutput');
  if (!/^https?:\/\//i.test(link)){ out.value = '⚠️ Sahi link likho (https:// se shuru ho)'; return; }
  if (!pass){ out.value = '⚠️ Password likho'; return; }
  if (!window.crypto || !crypto.subtle){ out.value = '⚠️ Ye tool HTTPS (Vercel link) par kholo'; return; }
  var locked = await encryptLink(link, pass);
  out.value = '    locked: { salt: "' + locked.salt + '", iv: "' + locked.iv + '", data: "' + locked.data + '" },';
  toast('🔐 Locked line ban gayi — copy karke project block mein paste karo');
}
function copyLocked(){
  var out = document.getElementById('lockOutput');
  if (!out.value || out.value.indexOf('locked:') !== 0){ toast('⚠️ Pehle locked line banao'); return; }
  out.select();
  if (navigator.clipboard) navigator.clipboard.writeText(out.value);
  else document.execCommand('copy');
  toast('📋 Copy ho gaya');
}
if (location.hash === '#lock') showLockTool();
loadProducts();
