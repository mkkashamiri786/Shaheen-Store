# SHAHEEN TV STORE — Ultra Professional UI v2.6

Free & Premium projects store by **Shaheen TV Developers**. Admin panel nahi hai — har project ki apni alag file hai, manually edit hoti hai.

## v2.6 update

- Header aur footer mein Shaheen ki apni logo image lag gayi hai (settings/settings.js mein `logoImage` se badal sakte ho), favicon bhi wahi hai

## v2.5 update

- Bottom navigation se Free wala button hata diya hai — ab sirf Home, Search, Premium, Channel hain (Free filter upar chips mein mojood hai)

## v2.4 update

- Featured wala sort dropdown hata diya hai — filter chips ab poori width lete hain
- Bottom navigation ke labels (khas taur par Free) pakka visible kar diye hain

## v2.3 update

- Premium Lock Tool wala section aur footer link hata diya hai
- Bottom navigation mein Free ka label nazar na aane wala masla fix

## v2.2 update

- Upar wala bara hero section (headline, buttons, Store Overview panel) hata diya hai — store khulte hi seedha search aur products aate hain
- Theme button par sun/moon dono nazar aane wala bug fix

## v2.1 Mobile Friendly update

- Mobile par har row mein **2 bare, saaf cards** (pehle 3 chhote cards the) — naam, info aur button asaani se parhe jate hain
- Compact hero taake products jaldi nazar aayein, sticky search bar, swipe hone wale filter chips
- Saare buttons ke bare tap targets (44px+), input par auto-zoom nahi hota
- Product aur premium popups mobile par neeche se bottom-sheet ki tarah khulte hain
- Features side-swipe cards mein, bottom navigation app jaisi

## v2.0 mein naya kya hai

- Premium glass hero section, live store overview (total / free / premium stats) aur featured product
- Smart search, All / Free / Premium / Favorites filter chips
- Product quick-view popup, share button (direct product link) aur favorites (dil wala button)
- Dark / Light mode toggle (visitor ki choice save ho jati hai)
- Mobile app jaisi bottom navigation, scroll animations, skeleton loading
- Category chips khud ban jate hain; chaho to project file mein `category`, `featured: true`, `version` bhi likh sakte ho
- Purani tooti hui `project-9/10/11` script lines hata di hain (wo files mojood nahi theen)
- Saare purane projects, links, premium lock system aur APK bilkul same hain

## Folders

| Folder/File | Kaam |
|---|---|
| `index.html` | Store ka main page |
| `projects/` | Har project ki alag file (`project-1.js`, `project-2.js`, ...) |
| `projects/template-project.txt` | Naya project banane ka template |
| `settings/settings.js` | Store ka naam, WhatsApp number, theme |
| `css/style.css` | Ultra UI design |
| `js/engine.js` | Engine code |

## Naya project

1. `projects/` mein nayi file banao, maslan `project-9.js` (template se copy karo).
2. `index.html` mein us ki line add karo: `<script src="projects/project-9.js"></script>`
3. Commit — Vercel khud live kar dega.

Premium link ko locked (encrypted) karwana ho to Muse ko link aur password bhej do, locked line bana kar de dega — code dekh kar link nahi milega.

Poori guide: [GUIDE-ROMAN-URDU.txt](GUIDE-ROMAN-URDU.txt)
