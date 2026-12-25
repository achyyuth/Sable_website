# Sable Website — by Magnitude Devs

Official web showcase, 220-blueprint explorer, interactive Discord server simulator, and `/build` AI Prompt Studio for **Sable**.

## Files Included
- `index.html` — Semantic HTML5 landing page, 220-blueprint explorer, AI Prompt Studio, 3-stage AI overview, command deck & Discord preview modal
- `styles.css` — Custom Obsidian & Platinum luxury design system (100% responsive for mobile & desktop)
- `app.js` — Modular ES6 JavaScript powering instant search, 13 category tabs, 16 style filters, live Discord channel/role simulator, and prompt builder
- `data/blueprints.json` — All **220 real Sable blueprints** (1,108 categories, 3,813 channels, 3,449 roles) exported directly from the bot
- `favicon.svg` — Custom geometric Sable diamond-S vector icon

## Deploy Free on GitHub Pages + `sable.is-a.bot`
1. Create a public GitHub repo (for example `sable-web`) and upload all files from this ZIP (keeping `data/blueprints.json` inside the `data/` folder).
2. In your repo go to **Settings → Pages** → set Source to **Deploy from a branch (`main` / root)**.
3. Fork **`https://github.com/free-domains/is-a.bot`** and create **`domains/sable.json`**:
   ```json
   {
     "owner": {
       "username": "YOUR_GITHUB_USERNAME"
     },
     "records": {
       "CNAME": "YOUR_GITHUB_USERNAME.github.io"
     }
   }
   ```
4. Open a Pull Request on `free-domains/is-a.bot`. Once merged, set **`sable.is-a.bot`** as the Custom Domain in your repo's **Settings → Pages** and enable **Enforce HTTPS**.

---
Crafted by **Magnitude Devs**.
