# ChemStock AI — React PWA

Upload warehouse PDFs → AI extracts stock tables → instant sales lists.
Runs on Vercel, installs on iPhone like a native app.

---

## Deploy to Vercel in 3 Steps

### Step 1 — Push to GitHub

```bash
cd chemstock-react
git init
git add .
git commit -m "ChemStock AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chemstock-ai.git
git push -u origin main
```

### Step 2 — Import on Vercel

1. Go to **vercel.com** → New Project
2. Import your GitHub repo
3. Framework: **Create React App** (auto-detected)
4. Click **Deploy**

Done. Vercel gives you a URL like `https://chemstock-ai.vercel.app`

### Step 3 — (Optional) Set your API URL

In Vercel → Project → Settings → Environment Variables:

```
REACT_APP_API_URL = https://your-backend.railway.app/api/v1
```

Redeploy. The frontend will now point to your cloud backend.

---

## Add to iPhone Home Screen

1. Open the Vercel URL in **Safari** on your iPhone
2. Tap the **Share button** (box with arrow ↑)
3. Scroll down → **"Add to Home Screen"**
4. Tap **Add**

It opens full-screen, no browser bar — exactly like a native app. ✅

---

## Local Development

```bash
npm install
npm start
# Opens at http://localhost:3000
```

To point at your local backend:
```bash
echo "REACT_APP_API_URL=http://localhost:8000/api/v1" > .env.local
npm start
```

---

## Project Structure

```
src/
├── App.jsx                  # Root with tab navigation
├── index.js / index.css     # Entry point + CSS variables
├── services/
│   └── api.js               # All API calls
├── hooks/
│   └── useStockData.js      # useAsync / useList hooks
├── components/
│   ├── UI.jsx               # Shared components (Button, Toast, Sheet…)
│   └── StockItemRow.jsx     # Individual stock row card
└── pages/
    ├── Dashboard.jsx        # KPI grid + quick nav
    ├── Upload.jsx           # PDF upload with drag & drop
    ├── StockList.jsx        # Reusable list (ready/new/low/old/recovered)
    └── Settings.jsx         # API URL config + about
```

---

## Backend

The React app is just the frontend. It talks to your FastAPI backend.

See the `backend/` folder in the main `ChemStockAI` project, or deploy it on:
- **Railway** (free tier): connect GitHub, set `DATABASE_URL`
- **Render** (free tier): connect GitHub, add PostgreSQL add-on
- **Your Mac**: `docker-compose up` — then use your Mac's IP in Settings
