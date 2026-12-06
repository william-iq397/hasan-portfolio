# Hasan Mohammed — Dune Cinematic Portfolio

Interactive single-page developer portfolio for **Hasan Mohammed**, set inside the cinematic world of **Dune** with continuous scroll backdrop transitions, six click-triggered Dune transitions, borderless editorial typography (`Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`), and local 65mm-style desert & architectural imagery.

## Updating Content (JSON)

Edit any file inside `src/data/` without modifying React components:

- `src/data/profile.json` — Name, role, prologue display headline, portrait path, location, biography, and editorial focus areas.
- `src/data/experience.json` — Mentat chronology milestones rendered along the interactive trajectory track.
- `src/data/projects.json` — Selected Works (`code`, `title`, `tagline`, `description`, `architectureNote`, `technologies`, `screenshot`, `githubUrl`, `liveUrl`).
- `src/data/skills.json` — Organized engineering capabilities (`Frontend`, `Backend`, `Databases`, `Tools`, `AI`).
- `src/data/contact.json` — Contact details (`email`, `phone`, `githubUrl`, `linkedinUrl`, `cvFilename`).
- `src/data/scenes.json` — Chapter sequence, Roman numeral index, unique click-transition kinds, and desert/brutalist backdrop image paths.

## Replacing Images

All local images live inside `public/images/`:

- `public/images/dune/` — Full-bleed Arrakis, Arrakeen Brutalist Sanctuary, Sietch Archive, Ornithopter Sky, and Eclipse Basin vistas
- `public/images/profile/` — Portrait photography
- `public/images/projects/` — High-resolution project showcase imagery

To add or replace a project image, drop the file into `public/images/projects/` and update `screenshot` in `src/data/projects.json`.

## Local Development

```bash
npm install
npm run dev
npm run build
```
