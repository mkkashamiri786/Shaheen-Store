# SHAHEEN TV STORE — Professional Category UI v3.0

Free & Premium store by **Shaheen TV Developers**. Admin panel nahi hai — har product ki apni alag file hai, manually edit hoti hai.

## v3.0 — Category Edition

Store ab **3 professional categories** mein hai. Har category ka **alag folder** hai, aur har product ki **alag file** usi folder mein hai:

| Category | Folder | Button |
|---|---|---|
| 🌐 **Website** | `projects/website/` | Open Website |
| 💻 **Code & ZIP Files** | `projects/code-zip/` | Download Code |
| 📱 **App & APK** | `projects/app-apk/` | Download APK |

- Upar bare **category cards** (har category ki product ginti ke sath), filter chips, desktop menu aur mobile bottom navigation — sab categories par set hain
- Category aur Free/Premium/Favorites filter **ek sath** chal sakte hain (maslan: App & APK + Free)
- Har card par category ka rang-daar chip hai: Website = neela, Code & ZIP = jamni, App & APK = hara
- Search mein `website`, `code`, `zip`, `apk`, `app` likhne se bhi products mil jate hain
- `settings/settings.js` ab sahi load hota hai (pehle line missing thi)
- Purani missing `project-0/11–30` lines (404 deti theen) hata di hain
- Saare purane products aur links bilkul same hain

### Abhi ki setting

- 🌐 **Website (7):** Shaheen Blogger, Shaheen Sports TV, GitHub Manager, Malti Downloader, Terabox Player, Age Calculator, Al-Quran
- 💻 **Code & ZIP Files (0):** folder aur template tayyar hai — pehli file add karte hi category live ho jayegi. Do example files (Portfolio Template, SHAHEEN-MD Bot) placeholder links ki wajah se band rakhi hain
- 📱 **App & APK (3):** Ai Toolkit 2.0, Muse AI, MovieBox Premium

## Folders

| Folder/File | Kaam |
|---|---|
| `index.html` | Store ka main page — products category wise yahan se load hote hain |
| `projects/website/` | 🌐 Har website ki alag file + `template-website.txt` |
| `projects/code-zip/` | 💻 Har code/ZIP ki alag file + `template-code-zip.txt` |
| `projects/app-apk/` | 📱 Har app/APK ki alag file + `template-app-apk.txt` |
| `settings/settings.js` | Store ka naam, logo, WhatsApp number, theme |
| `css/style.css` | Professional UI design |
| `js/engine.js` | Engine code |

## Naya product

1. Apni category ke folder mein nayi file banao (usi folder ke template se copy karo), maslan `projects/app-apk/app-4-meri-app.js`.
2. `index.html` mein usi category wale hisse mein line add karo: `<script src="projects/app-apk/app-4-meri-app.js"></script>`
3. Commit — Vercel khud live kar dega.

Product file mein ye line category batati hai — folder ke hisab se likho:

```js
category: "website",   // ya "code-zip" ya "app-apk"
```

Premium link ko locked (encrypted) karwana ho to Muse ko link aur password bhej do, locked line bana kar de dega.

Poori guide: [GUIDE-ROMAN-URDU.txt](GUIDE-ROMAN-URDU.txt)
