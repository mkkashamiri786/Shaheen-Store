/* ============================================================
   SHAHEEN TV STORE — Auto-Sync API (Vercel Serverless Function)
   Admin panel yahan data save karta hai, store (index) yahan se
   taza data leta hai. Data Vercel Blob storage mein rehta hai.
   Premium links encrypted aate hain, server unhein khol nahi sakta.
   ============================================================ */
const crypto = require('crypto');
const { put, get } = require('@vercel/blob');

const DATA_PATH = 'shaheen-store-data.json';
const SEED = {
  "version": 2,
  "updatedAt": "2026-12-31T14:32:10.423Z",
  "adminPassSalt": "BK4nbqtL7n3mGiNR5ZbLaA==",
  "adminPassHash": "g2svjzJmgTxIYFR4mQvF4PO/NvpkFUtULZa2tIG4BZg=",
  "settings": {
    "whatsapp": "",
    "siteName": "SHAHEEN TV STORE",
    "heroTitle": "Free & Premium Products",
    "description": "",
    "theme": "dark",
    "accentColor": "#e50914",
    "footerText": "by Shaheen TV Developers",
    "links": [
      {
        "label": "\ud83d\udce2 WhatsApp Channel",
        "url": "https://whatsapp.com/channel/0029VaC5Nk40VycCVuNq362Q"
      }
    ]
  },
  "products": [
    {
      "id": "p1",
      "name": "SHAHEEN-MD WhatsApp Bot",
      "info": "Multi-session WhatsApp bot, Telegram se full control aur pairing. Premium version mein saare commands unlock hain.",
      "image": "https://images.unsplash.com/photo-1611746872915-64382b5c76da?auto=format&fit=crop&w=900&q=80",
      "type": "premium",
      "price": "Rs 999",
      "locked": {
        "salt": "VxKp6Ah7BZB67dQ4bxw9ng==",
        "iv": "fmTdYivln2EWNp3O",
        "data": "95JwN8dKGsOcU+ykJkcZ9/6N/POVVc5rzzplX9omgKaTyFjnevgju575AIYORZn2ez0="
      }
    },
    {
      "id": "p2",
      "name": "Movies & Series Website",
      "info": "Netflix style movies website, video player aur watermark ke sath. Premium download password ke baad open hoga.",
      "image": "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80",
      "type": "premium",
      "price": "Rs 1,499",
      "locked": {
        "salt": "2T7VocGRYS3CNrLFct600g==",
        "iv": "mwpnthCZ8UsXj2I6",
        "data": "BXptgN7ZMR7RvWoUv1Tbygr5IcPqgCBlNucF5ILwxOE9BPmHE6CAQ4Xxt9OzZ3+74Rg="
      }
    },
    {
      "id": "p3",
      "name": "Portfolio Website Template",
      "info": "Professional dark style portfolio website. Bilkul free hai, click karte hi direct open ho jayegi.",
      "image": "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=900&q=80",
      "type": "free",
      "price": "",
      "link": "https://example.com/portfolio-template"
    },
    {
      "id": "p4",
      "name": "GitHub File Tool",
      "info": "Kai GitHub accounts connect karke files upload, rename aur delete karein. Free tool, direct open karein.",
      "image": "https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=900&q=80",
      "type": "free",
      "price": "",
      "link": "https://example.com/github-tool"
    },
    {
      "id": "p5",
      "name": "Logo Design Pack",
      "info": "Professional logo designs ka pack, apne channel aur website ke liye. Free download, direct open karein.",
      "image": "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=900&q=80",
      "type": "free",
      "price": "",
      "link": "https://example.com/logo-pack"
    },
    {
      "id": "p6",
      "name": "AI Tools Website",
      "info": "AI tools wali premium website, saare tools ek hi jagah. Password ke baad open hogi.",
      "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80",
      "type": "premium",
      "price": "Rs 799",
      "locked": {
        "salt": "cgteTO5yKH2aQaILxv2oZw==",
        "iv": "Iah6vw4JFl0Ux6lB",
        "data": "3WPp0oiV02TPqDMQYDmqFBiJkhH8g7MMEihIWFvAaN41ZgFoMxAUr2km7y4="
      }
    }
  ]
};

const loginFails = new Map();

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

function setupNeeded() {
  return !process.env.BLOB_READ_WRITE_TOKEN;
}

async function readData() {
  if (setupNeeded()) return { data: SEED, setupNeeded: true };
  for (const access of ['private', 'public']) {
    try {
      const result = await get(DATA_PATH, { access, useCache: false });
      if (result && result.stream) {
        const text = await new Response(result.stream).text();
        const data = JSON.parse(text);
        if (data && Array.isArray(data.products)) return { data, setupNeeded: false };
      }
    } catch (e) { /* doosra access try karein / seed par jayein */ }
  }
  return { data: SEED, setupNeeded: false, seeded: true };
}

async function writeData(data) {
  const body = JSON.stringify(data);
  const opts = {
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  };
  try {
    await put(DATA_PATH, body, { ...opts, access: 'private' });
  } catch (e) {
    await put(DATA_PATH, body, { ...opts, access: 'public' });
  }
}

function secret() {
  return process.env.BLOB_READ_WRITE_TOKEN || 'shaheen-store-dev-secret';
}
function makeToken() {
  const payload = 'admin.' + (Date.now() + 12 * 60 * 60 * 1000);
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  return payload + '.' + sig;
}
function verifyToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'admin') return false;
  if (Number(parts[1]) < Date.now()) return false;
  const expected = crypto.createHmac('sha256', secret())
    .update(parts[0] + '.' + parts[1]).digest('base64url');
  const a = Buffer.from(expected);
  const b = Buffer.from(parts[2]);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function verifyPassword(password, data) {
  if (!data.adminPassSalt || !data.adminPassHash) return password === 'admin123';
  const hash = crypto.pbkdf2Sync(
    String(password), Buffer.from(data.adminPassSalt, 'base64'), 120000, 32, 'sha256'
  ).toString('base64');
  const a = Buffer.from(hash);
  const b = Buffer.from(data.adminPassHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function validateData(data) {
  if (!data || !Array.isArray(data.products)) return 'Data sahi nahi hai';
  if (data.products.length > 500) return 'Products bohot zyada hain';
  if (!data.settings || typeof data.settings !== 'object') return 'Settings sahi nahi hain';
  for (const p of data.products) {
    if (!p.id || !p.name || typeof p.name !== 'string') return 'Kisi product ka naam missing hai';
    if (p.password) return 'Premium password plain text mein nahi bheja ja sakta';
    if (p.type === 'premium') {
      if (!p.locked || !p.locked.salt || !p.locked.iv || !p.locked.data) {
        return '"' + p.name + '" ka premium link encrypted nahi hai';
      }
      if (p.link) return '"' + p.name + '" ka premium link plain text mein nahi bheja ja sakta';
    } else if (!/^https?:\/\//i.test(p.link || '')) {
      return '"' + p.name + '" ka link sahi nahi hai';
    }
    if (p.image && String(p.image).length > 900000) {
      return '"' + p.name + '" ki photo bohot bari hai — image link istemal karein';
    }
  }
  if (JSON.stringify(data).length > 3800000) {
    return 'Data bohot bara hai — bari photos ki jagah image links istemal karein';
  }
  return null;
}

function publicData(data) {
  const copy = JSON.parse(JSON.stringify(data));
  delete copy.adminPassSalt;
  delete copy.adminPassHash;
  return copy;
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const { data, setupNeeded: need } = await readData();
      return send(res, 200, { ok: true, setupNeeded: need, data: publicData(data) });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Method allowed nahi hai' });

    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    body = body || {};
    const action = body.action;

    if (action === 'login') {
      if (setupNeeded()) {
        return send(res, 503, {
          setupNeeded: true,
          error: 'Auto-Sync setup baaki hai: Vercel project mein Storage → Create Database → Blob bana kar project se connect karein, phir Redeploy karein.',
        });
      }
      const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
      const now = Date.now();
      const fails = (loginFails.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
      if (fails.length >= 8) {
        return send(res, 429, { error: 'Bohot zyada ghalat koshishen. 10 minute baad dobara koshish karein.' });
      }
      const { data } = await readData();
      if (!verifyPassword(body.password || '', data)) {
        fails.push(now);
        loginFails.set(ip, fails);
        return send(res, 401, { error: 'Ghalat admin password!' });
      }
      loginFails.delete(ip);
      return send(res, 200, { ok: true, token: makeToken() });
    }

    if (action === 'load') {
      if (!verifyToken(body.token)) return send(res, 401, { error: 'Pehle admin login karein' });
      const { data, setupNeeded: need } = await readData();
      return send(res, 200, { ok: true, setupNeeded: need, data });
    }

    if (action === 'save') {
      if (setupNeeded()) {
        return send(res, 503, {
          setupNeeded: true,
          error: 'Auto-Sync setup baaki hai: Vercel mein Blob storage connect karke Redeploy karein.',
        });
      }
      if (!verifyToken(body.token)) return send(res, 401, { error: 'Pehle admin login karein' });
      const err = validateData(body.data);
      if (err) return send(res, 400, { error: err });
      const data = body.data;
      data.version = 2;
      data.updatedAt = new Date().toISOString();
      await writeData(data);
      return send(res, 200, { ok: true, updatedAt: data.updatedAt });
    }

    return send(res, 400, { error: 'Action sahi nahi hai' });
  } catch (e) {
    return send(res, 500, { error: 'Server error: ' + String((e && e.message) || e) });
  }
};
