# Inkwell — learn while you type

A fully offline typing trainer for exam preparation. Instead of typing random
words, you type your own course notes: every drill is a fact worth memorizing,
so each rep is retrieval practice for the exam and typing practice at the same
time.

React + Vite, no backend. Courses and progress live in your browser's
localStorage.

## Run it

```bash
npm install     # once
npm run dev     # development, opens on http://localhost:5173
```

For a permanent offline build:

```bash
npm run build
npm run preview # serves the built app from dist/
```

## Offline / PWA

The app is a PWA. When deployed (any static host: Vercel, Netlify, GitHub
Pages, ...), the first visit installs a service worker that precaches the
entire app — after that it loads with no internet, and Chrome/Edge offer
**Install app** so it runs in its own window like a desktop app. New deploys
are picked up automatically on the next online visit.

Note for subpath hosting (e.g. GitHub Pages at `/repo-name/`): set
`base: '/repo-name/'` in `vite.config.js` and rebuild.

## Workflow

1. On the home page, press **Copy AI prompt**.
2. Paste the prompt into any AI chat (Claude, ChatGPT, ...) and attach your
   slide PDF or notes. The AI replies with a JSON course file.
3. Save the reply as a `.json` file and drop it anywhere on the home page
   (or use **Add course file**).
4. Pick a course, pick a lesson, type. Mistakes are marked in red and must be
   corrected before a drill completes. After each sentence, its study note
   appears — read it, press Enter, keep going.

## Course file format

```json
{
  "title": "Operating Systems - Week 3",
  "code": "CSC 301",
  "description": "Process scheduling and deadlocks",
  "lessons": [
    {
      "title": "Process states",
      "drills": [
        {
          "text": "A process moves from ready to running when the scheduler dispatches it.",
          "note": "The five states are new, ready, running, waiting, and terminated."
        }
      ]
    }
  ]
}
```

- `title` and `lessons` are required; `code`, `description`, and `note` are
  optional.
- Each `drill.text` should be one self-contained sentence (60–180 characters)
  that carries the actual fact — that sentence is what your fingers rehearse.
- Smart quotes, em dashes, and other hard-to-type unicode are automatically
  flattened to plain ASCII on import.

`example-course.json` in the repo root is a ready-made file you can import to
see the format in action.

## The generation prompt

`prompt.md` in the repo root is the full prompt for generating course files:
copy its contents into any AI chat, attach your slides, and save the JSON
reply as a `.json` file. The **Copy AI prompt** button in the app copies this
same file, so editing `prompt.md` updates both.
