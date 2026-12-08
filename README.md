# Portfolio XP

A Windows XP-style personal portfolio. Plain HTML/CSS/JS with no build step and no dependencies.
Open `index.html` in a browser to run it.

## Files

```
index.html          page shell, icon sprite, boot / log-on / shutdown screens
css/style.css       all styling (Luna-style windows, taskbar, Start menu, apps)
js/content.js       ← ALL your text, links and image paths live here
js/app.js           window manager + apps (About, Projects, Resume, Contact, ...)
assets/img/         placeholder images (replace these)
RESEARCH.md         the AI-website and AI-writing research, and how it shaped this site
tools/check-copy.js run "node tools/check-copy.js" after editing copy
```

## Making it yours

1. **Text**: edit `js/content.js` (bio, skills, projects, resume, Reinit), then run `node tools/check-copy.js`. The rules are in RESEARCH.md section 7.
2. **Photos**: files live in `assets/img/`.
   | File | Used for | Status |
   |---|---|---|
   | `zein.jpg` | About Me photo (600×600 crop) | done |
   | `zein-avatar.jpg` | Start menu, log-on tile (160×160 crop) | done |
   | `project-<id>.svg` | project screenshots, 800×600 (ufg, medport, metabase, spa, fridge, rust, shell, contacts) | placeholders |
   JPG/PNG/WebP all work; just update the path in `content.js`.
3. **Resume PDF**: export a version *without your phone number*, drop it in `assets/` and set `resumeFile`.

## Handy URLs

- `index.html?boot=0` skips the boot and log-on screens (useful while editing)
- `index.html?open=projects` or `?open=project:ufg,contact` opens windows on load (deep links)

## Hosting

Any static host works: GitHub Pages, Netlify, Vercel, Cloudflare Pages. Upload the folder as is.
