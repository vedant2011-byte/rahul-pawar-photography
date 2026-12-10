# फोटोवाला — Rahul Pawar School of Photography

Production website and admission system for the academy in Chinchwad, Pune.

## Stack

- React 18 + TypeScript + Vite (cinematic front end)
- Express + SQLite (`node:sqlite`, no native build step)
- Session cookies, scrypt password hashing, server-side authorisation
- Local disk uploads in `data/uploads` (serve through the app; swap for cloud storage later)
- Optional SMTP email through nodemailer

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

The database is created on first start at `data/academy.db`, with 7 courses,
8 published gallery stills and the default website content.

```bash
npm run build        # typecheck + production build into dist/
npm start            # production server (serves dist/)
```

## Administrator

The first administrator is created from `.env` only when the admin table is empty:

```
ADMIN_EMAIL=...
ADMIN_PASSWORD=...
```

A `.env` file already exists in this project with a generated password. Open it to read
the sign-in details, then change the password inside the dashboard or in `.env` before
the first deployment. There is no public admin registration.

Admin URL: `/admin`

Capabilities: overview stats, application search and filters, status changes, private
notes, CSV export, course CRUD and publishing, gallery uploads with captions and order,
full website content editing, contact messages, admissions open/closed switch.

## Environment

Copy `.env.example` and fill what you need.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public URL. Used by the sitemap, robots.txt and secure cookies. |
| `PORT`, `HOST` | Server binding. Use `HOST=0.0.0.0` behind a proxy or in a container. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account. |
| `SMTP_*`, `MAIL_FROM` | Email delivery. Leave empty and enquiries still save. |
| `ADMIN_NOTIFICATION_EMAIL` | Where new enquiry alerts go. |

Email is **not** configured in this project. Enquiries save to the database and appear in
the dashboard. No email is sent, and the site never claims that one was.

## Supplied assets

All client media was mapped into a clear structure:

```
public/assets/brand/    logo-alpha.png (transparent wordmark), logo-seal.jpg, favicon-256.png, og-image.jpg
public/assets/videos/   intro-desktop-16x9.mp4, intro-mobile-9x16.mp4, academy-film.mp4, posters
public/assets/images/   instructor.jpg, academy-01..08.jpg, academy-wide-01..02.jpg, lens-still.jpg
```

Paths are centralised in `src/lib/assets.ts`.

The academy reel (`academy-film.mp4`) was re-cut from the supplied student video to remove
the burned-in "largest photography academy" caption and the black caption cards. The
footage is the client's own. The original files remain in the project root.

## Content honesty

- No fees, durations, certification, placement or student-count claims are published.
- Course copy is marked as an overview; the academy confirms schedules and fees.
- Instructor profile text is a placeholder flagged for editing in the dashboard.
- Gallery items are academy film stills. Real student work is added through the admin upload.
- Admission availability is controlled from the dashboard. The historical 15 November date is not shown.

## Deployment

The server must run as a long-lived Node process and `data/` must be on persistent disk.

```bash
npm ci
npm run build
NODE_ENV=production SITE_URL=https://your-domain HOST=0.0.0.0 PORT=5173 npm start
```

Reverse proxy (nginx, Caddy, a platform router) should forward HTTPS to port 5173.
Set `SITE_URL` to the https address so the admin cookie gets the `Secure` flag.

Docker:

```bash
docker build -t fotowala .
docker run -p 5173:5173 -v fotowala-data:/app/data --env-file .env fotowala
```

`NODE_ENV=production` and `HOST=0.0.0.0` are set in the image.

## Before launch

1. Replace the placeholder `SITE_URL` and confirm the canonical/OG tags.
2. Sign in to `/admin` and replace the instructor profile placeholder.
3. Add real student work, or leave the gallery as academy stills.
4. Add social links only if the academy supplies them.
5. Review the privacy policy and terms with the academy.
6. Configure SMTP if email acknowledgements are wanted.
