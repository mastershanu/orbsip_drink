# OrbSip Website

Fresh juice with edible orbs website for **ORBSIP INNOVATION HUB AND VENTURES PRIVATE LIMITED**.

## Run locally in VS Code + Chrome

1. Extract this zip folder and open it in **VS Code**.
2. Make sure **Node.js 20+** is installed (`node -v`).
3. Open the VS Code terminal and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open **http://localhost:3000** in **Google Chrome**.

### Other useful commands

- **Frontend-only dev (auto-opens Chrome):** `npm run dev:vite`
- **Type check:** `npm run lint`
- **Build for Netlify / production:** `npm run build` (outputs to `dist/`)
- **Preview production build:** `npm run preview`

## Deploy to Netlify

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- SPA redirects are already configured in `netlify.toml` and `public/_redirects`.

## Optional email configuration

Copy `.env.example` to `.env` if you want automatic SMTP order emails when running the Node server (`npm run dev`). Without SMTP settings, Pre-Booking orders still generate a reference ID, summary, and direct `mailto:core.orbsip@gmail.com` dispatch button.
