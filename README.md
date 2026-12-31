# SHAHEEN TV STORE — Auto-Sync

Free & Premium products store by **Shaheen TV Developers**. Admin panel aur store (index) **Auto-Sync se connected** hain — admin mein product add/edit/delete karte hi store par foran live ho jata hai.

## Files

| File | Kaam |
|---|---|
| `index.html` | Store (customers ke liye) — server se taza data, 30s auto-refresh |
| `admin.html` | Admin panel (sirf owner ke liye) |
| `api/store.js` | Auto-Sync API (Vercel Serverless Function) |
| `package.json` | `@vercel/blob` dependency |
| `store-data.js` | Shuru ke sample products (seed/backup) |

## Setup (ek dafa)

1. Vercel project → **Storage → Create Database → Blob** → naam `shaheen-store-data`, access **Private** → project se **Connect** karein.
2. Saari files GitHub repository ke root mein upload karein (`api/store.js` apne `api` folder mein). Vercel khud deploy kar dega.
3. Store: `/` · Admin: `/admin` · Pehla admin password: `admin123` — login karke foran change karein.

Premium links server par **AES-GCM encrypted** save hote hain — sahi password par hi khulte hain. Backup file kabhi GitHub par upload na karein.

Poori guide: [GUIDE-ROMAN-URDU.txt](GUIDE-ROMAN-URDU.txt)
