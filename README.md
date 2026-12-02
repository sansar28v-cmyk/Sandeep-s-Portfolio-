# Sandeep V — Portfolio

Interactive portfolio built with React, TypeScript, Tailwind CSS, GSAP, Lenis smooth scroll and a 2D-canvas cursor-particle finale.

All text, links, projects, certificates, timeline entries and stack chips live in one file: [`src/data/content.ts`](src/data/content.ts). You never need to edit a component to change content.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Edit content (`src/data/content.ts`)

| What | Where |
| --- | --- |
| Name in the hero block and header | `hero.displayName`, `nav.brand` |
| Word the cursors spell in the finale | `hero.particleWord` |
| Browser tab title | `meta.siteTitle` (and `<title>` in `index.html`) |
| Email, LinkedIn, GitHub, resume | `links` |
| Hero intro, status lines, stats | `hero.introParagraph`, `hero.statusLines`, `hero.stats` |
| About text and timeline | `about.paragraphs`, `about.timeline` |
| Stack tabs and chips | `stackSection.tabs` (add or remove tabs freely) |

A stat value that starts with a number (`"9.0"`, `"10+"`) counts up when it scrolls into view.

## Projects

Edit `projectsSection.projects`. `liveUrl` and `githubUrl` are optional: leave one out and its button is not shown.

```ts
{
  id: "my-project",
  title: "Project name",
  category: "Short tag",
  description: "What it does.",
  tech: ["React", "FastAPI"],
  liveUrl: "https://example.vercel.app",        // optional
  githubUrl: "https://github.com/you/repo",     // optional
  artwork: "neural", // "neural" | "orbital" | "waveform" | "mesh" | "pipeline" | "matrix"
  featured: false,   // true = the card spans two columns on desktop
}
```

## Certificates

Certificates are organised in groups (`certificatesSection.groups`), one card per group. On phones the groups become category buttons that show one group at a time.

1. Put the image (`.jpg`, `.png`, `.webp`) or `.pdf` in `public/certificates/`.
2. Add an entry to the `items` list of the group it belongs to:

```ts
{
  id: "unique-id",
  title: "Certificate title",
  issuer: "Organiser",
  date: "27 February 2026",
  note: "Certificate of Participation",   // optional
  fileUrl: "/certificates/my-file.jpg",
}
```

To add, rename, reorder or remove a group, edit the `groups` list itself (`{ id, heading, items }`). The count badges update on their own; an empty group shows "Add your first certificate".

## Portrait

The portrait is `public/images/portrait.png`, used in the hero circle and as the pixel source for the finale.

- A square, transparent PNG works best: the accent circle shows behind you and changes with the accent switcher.
- In the ending animation the cursors assemble your face, then this same photo sharpens in beneath them. Use an image of about 900 px or more so it stays crisp there.
- An opaque photo also works; it is cropped to a circle.
- To use a different file name, change `hero.portraitSrc`.

## Resume

The resume button opens `public/resume.jpg`. To use a PDF instead, add it to `public/` and set `links.resume` to its path, for example `"/resume.pdf"`.

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Vercel detects Vite. Build command `npm run build`, output directory `dist`.

## Motion and accessibility

- Animation uses transforms, opacity and canvas only.
- The finale uses about 6,000 cursor particles on desktop and 2,000 on phones, and sheds load on slow devices.
- With `prefers-reduced-motion: reduce`, the preloader, cursor swarm, wireframe reveals and scroll finale are replaced by static content.
