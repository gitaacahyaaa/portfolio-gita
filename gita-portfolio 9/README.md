# Gita Cahya Portfolio

Static portfolio site built with the original HTML, CSS, and JavaScript setup. Supabase remains the content store and admin login provider.

## Supabase setup

1. Create or open the Supabase project you want this portfolio to use.
2. In **SQL Editor**, run the complete `supabase-schema.sql` file. It creates or upgrades the content tables, row-level security policies, and public image bucket, then inserts the supplied starter content. It also removes the unsupported `Data Structures` skill. Running it again is safe.
   If the original schema was already installed earlier, also run the one-line `add-project-github.sql` migration before saving GitHub links from the admin.
3. In **Authentication → Users**, create an account for the portfolio editor. Turn off public sign-ups in the Supabase Auth settings so only accounts you create can edit the site; any authenticated account can write to the CMS tables.
4. In **Project Settings → API**, copy the Project URL and `anon` / publishable key into `config.js`:

   ```js
   window.SITE_CONFIG = {
     url: "https://YOUR-PROJECT.supabase.co",
     anonKey: "YOUR-ANON-OR-PUBLISHABLE-KEY"
   };
   ```

   The browser key is intended to be public. Do not put a service-role key in this file.

5. Host the contents of this folder on any static web host that serves the files together. Open `admin.html` on that hosted site to sign in and edit. The public site is `index.html`.

If the homepage portrait was changed accidentally, use the **Pakai lagi foto bawaan** button in the admin's **Foto beranda** section. Or run `restore-home-photo.sql` in the Supabase SQL Editor. This resets only the homepage portrait to the bundled `images/gita.webp`; it does not delete uploaded files from Storage.

If Supabase is not configured, the public page uses the bundled defaults. The admin requires Supabase.

## What the editor can change

The admin keeps the cover portrait, Introduction portrait, and project galleries separate. The **Foto cover & Introduction** section has independent previews, upload controls, and restore buttons; changing one does not change the other. Project photos are selected only after opening the intended project; the admin previews new selections before saving, shows which photos are already assigned, and lets you keep, remove, or reorder them. Uploads are compressed and stored in Supabase Storage under `project-images/home/`, `project-images/introduction/`, or `project-images/projects/<project-name>/`. The admin also edits cover text, page labels, Introduction and About copy, interest labels, skills and familiarity labels, project descriptions, demo and GitHub repository links, project order, and contact links. The portfolio preserves the supplied project descriptions and skill set except for removing `Data Structures`, which was not tied to a project in the supplied content.

The three Tech Stack rows move slowly sideways; the animation respects reduced-motion settings. The skill detail page is a separate `skill.html` page and opens only after a visitor selects a skill; it lists only projects tagged with that skill. Selecting a project opens a compact, borderless detail view with a swipeable photo gallery beside the description, project skills, and any saved demo or GitHub links. Projects are shown in an editorial list rather than a repeated card grid.

This is a static HTML/CSS/JavaScript project, so it does not need a `.env` file or a build step. Put the Supabase Project URL and public anon/publishable key in `config.js`. That key is visible in the browser by design; table and storage access is controlled by the SQL policies. Never use the service-role key in the site.

## Image loading

The supplied transparent portrait is a 700 × 1200 WebP at about 89 KB. It is served at its natural dimensions, with the cover image prioritized and the Introduction image lazy-loaded. Admin uploads retain transparency for PNG/WebP images, are resized to at most 1200 px for portraits or 1400 px for project photos, and are encoded as WebP when supported. They are stored in the public `project-images` bucket under separate `home/`, `introduction/`, and `projects/` paths.

## Files

- `index.html`, `skill.html`, `style.css`, `script.js`: public portfolio and separate skill detail page
- `admin.html`, `admin.js`: Supabase-backed editor
- `data.js`: editable-safe starter content/fallback
- `config.js`: Supabase browser URL and public key
- `supabase-schema.sql`: setup and upgrade SQL
- `add-project-github.sql`: one-line upgrade for existing Supabase projects to store optional GitHub links
- `restore-home-photo.sql`: optional one-time reset for the cover portrait
