# SHAHEEN TV STORE

Free & Premium products store by **Shaheen TV Developers** — pure HTML version, ready for **GitHub + Vercel**. No PHP, no database, no build step.

## Files

| File | Kaam |
|---|---|
| `index.html` | Store (customers ke liye) |
| `admin.html` | Admin panel (sirf owner ke liye) |
| `store-data.js` | Products + settings. Premium links is mein **encrypted** hain |
| `vercel.json` | Vercel settings (clean URLs, cache) |
| `404.html` | Ghalat link wala page |

## Deploy (GitHub + Vercel)

1. Saari files GitHub repository ke **root** mein upload karein (folder ke andar nahi).
2. [vercel.com](https://vercel.com) → **Add New → Project** → repository **Import** karein.
3. Framework Preset **Other** rehne dein, Build Command khaali — **Deploy** dabayein.
4. Store: `https://your-project.vercel.app` · Admin: `https://your-project.vercel.app/admin`

## Admin + Publish

- Pehla admin password: `admin123` — login karke foran change karein.
- Admin changes **draft** mein save hote hain. Live karne ke liye admin panel ke **🚀 Publish** section se `store-data.js` download karke GitHub par purani file se replace + Commit karein. Vercel khud redeploy kar dega.
- Premium links publish file mein password se **AES-GCM encrypted** hote hain — sahi password par hi khulte hain. Lamba premium password rakhein.
- Backup file (`shaheen-store-backup.json`) mein premium passwords hote hain — use kabhi GitHub par upload na karein.

Poori guide: [GUIDE-ROMAN-URDU.txt](GUIDE-ROMAN-URDU.txt)
