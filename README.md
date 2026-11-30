# DineMate AI

Find restaurants that fit how you eat. Save dining profiles (cuisine, budget, diet, group size, ambience),
search nearby restaurants ranked against them, or just ask the AI assistant in plain words.

**Stack:** MongoDB · Express · React (Vite + Tailwind) · Node.js · Google Places · Groq (AI chat)

```
Lab-7/
├── client/   React app       → http://localhost:5173
└── server/   Express API     → http://localhost:3001
```

---

## 1. Install the tools (once)

| Tool | Version | Get it |
|---|---|---|
| Node.js | 20 or newer | https://nodejs.org (LTS) |
| MongoDB | 7 or newer | https://www.mongodb.com/try/download/community — or a free cloud database at https://www.mongodb.com/atlas |
| Git (optional) | any | https://git-scm.com |

Check: `node -v` and `npm -v` should print versions.

**MongoDB on Windows:** install *MongoDB Community Server* (Complete, "Install as a Service"). It then runs by itself.
**Mac:** `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`.

## 2. Get the code

Either unzip `DineMate-AI.zip`, or clone it:

```bash
git clone https://github.com/Manthan-Upadhyay1/Lab-7.git
cd Lab-7
git checkout redesign-and-assistant   # only until it is merged into main
```

## 3. Install packages

Open a terminal in the project folder (the one with this README):

```bash
npm install
npm run install:all
```

## 4. Add your settings

Copy the two example files and fill them in:

```bash
# Mac / Linux / Git Bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
```powershell
# Windows PowerShell
copy server\.env.example server\.env
copy client\.env.example client\.env
```

**`server/.env`**

| Setting | What to put |
|---|---|
| `PORT` | `3001` (leave it) |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/dinemateDB` for local MongoDB, or your Atlas `mongodb+srv://...` string |
| `GROQ_API_KEY` | Free key from https://console.groq.com/keys — turns on the **Ask AI** chat |
| `GROQ_MODEL` | Optional, default `llama-3.3-70b-versatile` |
| `CLIENT_ORIGINS` | Only needed when deployed: your website address, e.g. `https://my-site.onrender.com` |

**`client/.env`**

| Setting | What to put |
|---|---|
| `VITE_API_URL` | `http://localhost:3001` |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps key with **Maps JavaScript API** and **Places API (New)** enabled — https://console.cloud.google.com/google/maps-apis |

Never commit the `.env` files; they are already in `.gitignore`.

## 5. Run it

```bash
npm run seed   # optional: adds 6 sample profiles (deletes existing profiles in dinemateDB)
npm run dev    # starts the API and the website together
```

Open **http://localhost:5173**. The terminal should show `Server Running on Port 3001` and
`MongoDB Connected Successfully`.

## 6. Using it

- **My profiles** section: create, edit, search and delete dining profiles (stored in MongoDB).
- **Find restaurants** (bottom-right, dark button): pick preferences, use your location or type a city, get ranked matches.
- **Ask AI** (bottom-right, maroon button): chat like *"cheap vegan food near me"* or *"romantic Italian in Mumbai for 2"*.
  It searches, refines (*"cheaper"*, *"vegan instead"*), loads your saved profiles and can save new ones. Mic button for voice.

## Troubleshooting

| You see | Fix |
|---|---|
| "Can’t reach your profiles" | The API is not running: `npm run dev` (or `cd server && npm start`) |
| "Database is not connected" | Start MongoDB, or check `MONGO_URI`. The server keeps retrying by itself. |
| "Missing VITE_GOOGLE_MAPS_API_KEY" | Add the key to `client/.env`, then restart `npm run dev` |
| "Set GROQ_API_KEY…" in the chat | Add the key to `server/.env`, then restart |
| "Port 3001 is already in use" | Close the other server, or change `PORT` (and `VITE_API_URL`) |
| Location does nothing | Allow location in the browser, or type a city instead |
| Check the API directly | http://localhost:3001/health → `{"api":"ok","database":"connected"}` |

## API reference

| Method | Route | Does |
|---|---|---|
| GET | `/profiles` | All profiles, newest first |
| GET | `/profiles/search/:text` | Search by name, city, cuisine, diet, notes |
| POST | `/profiles` | Create |
| PUT | `/profiles/:id` | Update |
| DELETE | `/profiles/:id` | Delete |
| GET | `/health` | API and database status |
| POST | `/assistant/chat` | AI chat (Groq), 20 messages/min per visitor |

## Deploying (Render)

- **API (Web Service):** root `server`, start `npm start`, env `MONGO_URI` (Atlas), `GROQ_API_KEY`, `CLIENT_ORIGINS=<your site URL>`.
- **Website (Static Site):** root `client`, build `npm install && npm run build`, publish `dist`,
  env `VITE_API_URL=<your API URL>`, `VITE_GOOGLE_MAPS_API_KEY`.
- **GitHub Pages:** the included workflow builds `client/`; set repo variable `VITE_API_URL` and secret `VITE_GOOGLE_MAPS_API_KEY`.

Photos from Unsplash.
