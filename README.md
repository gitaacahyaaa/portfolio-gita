# Gita Cahya — Portfolio

A personal portfolio website built with plain **HTML, CSS, and JavaScript** (no framework, no build step). All content is stored in **Supabase** and can be edited through a private admin page, so updating the site never requires touching the code.

> Live site: [portfolio-gitacahya.vercel.app](https://portfolio-gitacahya.vercel.app)

## Features

- **Full-screen sections:** Cover, Table of contents, Introduction, About me, Tech stack, Project portfolio, and Contact.
- **Tech stack reel:** skills move slowly sideways (respects reduced-motion settings). Selecting a skill opens a page listing only the projects that use it.
- **Project list with detail view:** each project opens a compact view with a swipeable photo gallery, description, skill tags, and optional demo and GitHub links.
- **Contact pills:** Email, Instagram, TikTok, GitHub, LinkedIn, and a Download CV button. A pill only appears when its link is filled in.
- **Admin page (`admin.html`):** log in to edit texts, photos, interests, skills, projects, contact links, and upload a CV, all without redeploying.
- **Fallback content:** if Supabase is not configured, the site shows the default content from `data.js`.

## Tech

- HTML, CSS, JavaScript
- [Supabase](https://supabase.com): database, authentication, and storage
- Fonts: Anton and DM Sans (Google Fonts)

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Main portfolio page |
| `skill.html` | Skill detail page (projects filtered by skill) |
| `style.css` | All styling |
| `script.js` | Loads content and renders the public site |
| `admin.html`, `admin.js` | Private editor connected to Supabase |
| `data.js` | Default content, also used as a fallback |
| `config.js` | Supabase URL and public key |
| `supabase-schema.sql` | Creates tables, access policies, and the storage bucket |
| `add-project-github.sql` | Upgrade for older setups: adds the GitHub link column to projects |
| `restore-home-photo.sql` | Optional: resets the cover photo to the bundled image |
| `images/` | Bundled portrait image |

## Getting started

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run all of `supabase-schema.sql`. It is safe to run more than once.
   If your project was created with an older version, also run `add-project-github.sql`.
3. Go to **Authentication → Users** and create one editor account.
   Then turn off public sign-ups, because any signed-in account can edit the content.
4. Go to **Project Settings → API** and copy the Project URL and the `anon` / publishable key into `config.js`:

   ```js
   window.SITE_CONFIG = {
     url: "https://YOUR-PROJECT.supabase.co",
     anonKey: "YOUR-ANON-OR-PUBLISHABLE-KEY"
   };
   ```

   The `anon` key is meant to be public. Access is controlled by the SQL policies.
   **Never put the `service_role` key in this project.**

### 2. Run locally

Because this is a static site, any local server works:

```bash
# Python
python3 -m http.server 8000

# or Node
npx serve
```

Open `http://localhost:8000`. The editor is at `http://localhost:8000/admin.html`.

### 3. Deploy

Upload the whole folder to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, and so on). This site is deployed on Vercel. Keep the files together in the same folder.

## Editing content

Open `admin.html` on your site and sign in with the editor account.

- **Teks & halaman:** page texts, section titles, and contact links (Email, Instagram, TikTok, GitHub, LinkedIn).
- **Foto cover & Introduction:** separate portraits for the cover and the Introduction section.
- **CV:** upload a PDF (max 10 MB) and the Download CV button appears in Contact. You can also paste an external link in the "Tautan CV" field.
- **Interests:** labels around the Introduction title.
- **Foto & proyek:** project descriptions, galleries, order, demo and GitHub links, and skill tags.
- **Skills:** the Tech Stack list, familiarity labels, and sizes.

Uploaded images are compressed in the browser and stored in the public `project-images` bucket in Supabase Storage.

## Notes

- No `.env` file or build step is needed.
- Add `.DS_Store` to a `.gitignore` file so macOS system files are not committed.

## Author

**Gita Cahya**, Informatics Education student.

- GitHub: [@gitaacahyaaa](https://github.com/gitaacahyaaa)
- LinkedIn: [Ni Luh Gede Gita Cahya Narayani](https://www.linkedin.com/in/ni-luh-gede-gita-cahya-narayani-746859376)
