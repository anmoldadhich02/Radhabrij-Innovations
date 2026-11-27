# RadhaBrij Innovations — Website Demo

The company website and interactive RadhaBrij CRM and Architrack ERP prototypes. The bundled ERP repository provides the original client, API controllers and database schema. The public demo runs those dashboards and SQL operations locally in the browser.

## Pages

- `/` — RadhaBrij Innovations company home, services menu and contact section.
- `/crm/index.html` — interactive real estate CRM demo with admin and employee views, leads, follow-ups, simulated calls and recordings, WhatsApp-style chat, property sharing, GPS demonstration and an expandable phone preview with light/dark themes.

- `/erp/index.html` — interactive architecture practice ERP demo with owner, super admin and employee views. Manage project assignments, drawing templates and checklists, time and attendance, site visits, announcements, personal tasks, and CSV reports in an expandable phone preview.

The CRM HTML includes its app styles, scripts and sample call audio so that the prototype remains portable.

## Deploy on Vercel

1. Import this GitHub repository as a new Vercel project.
2. Use **Other** for the framework preset.
3. Keep the repository root as the Root Directory.
4. Use the included build configuration. It copies the public website assets into `dist/`.
5. Deploy. No environment variables or backend services are required.

The included `vercel.json` supplies the static-site defaults.

Vercel's static deployment documentation: https://vercel.com/docs/builds/configure-a-build#skip-build-step

## Preview locally

Run `python3 demo-build/preview.py` from this directory and open http://localhost:8473. Choose **Explore ERP** or **Explore CRM**.

The preview serves only the public assets. For changes to the ERP source or demo adapter, run `npm install` and `npm run build` inside `demo-build/`. The generated browser assets are already included.

## Demo behaviour

- No authentication or production backend.
- CRM and personalization data reset on reload. ERP sample records persist in browser storage and can be restored with **Reset**.
- Account selection starts a local demo session. Database changes, password hashes and uploaded images stay in this browser. The network folder opens a sample register. Reports download as CSV.
- Lead imports, calls, messages, recordings, GPS and posting flows are illustrative simulations.
- The enlarged phone uses the same running demo state rather than opening a second app.
- Fonts are loaded from Google Fonts, with local font fallbacks.

## Contact

- Phone: 7763852992
- Email: radhabrijinnovations@gmail.com

Local preview servers, credentials, logs, backups and other CRM/backend projects are intentionally excluded.
