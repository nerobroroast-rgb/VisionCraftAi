# VisionCraft AI

**Dream it. Visualise it. Create it.** VisionCraft AI turns personal goals, hopes and next steps into a visual vision board. It is a responsive Next.js application with a one-question-at-a-time reflection flow, optional OpenAI image generation, editable boards and browser-based exports.

## Features

- Editorial landing page, About page, create flow, questionnaire, visual preferences, generation, preview and saved boards.
- Sixteen guided questions with optional skips, autosave and resume in `localStorage`.
- Editable affirmations with optional AI suggestions.
- Visual style, palette and format preferences, plus consent-gated reference photo uploads.
- Server-side OpenAI routes with Zod validation, generic error handling and basic per-instance rate limits.
- Personalised, category-specific images through the OpenAI Images API. If an API key is missing or generation fails, the app labels its sample imagery as demo content.
- Board editing: rename, edit answers and affirmations, change palette and dimensions, add or remove images, and rearrange images.
- High-resolution PNG, PDF, mobile wallpaper and desktop wallpaper exports.
- Board details in `localStorage`; generated and uploaded image blobs in IndexedDB.
- Responsive layouts, keyboard-accessible controls, progress and loading states, notifications and empty states.

## Tech stack

Next.js App Router, TypeScript, React, Tailwind CSS 4, shadcn/ui-style components, Lucide React, React Hook Form, Zod, OpenAI Node SDK, IndexedDB (`idb`), `html-to-image`, jsPDF and Sonner.

## Local installation

Requirements: Node.js 20 or newer and npm.

```bash
cd "VisionCraft AI"
npm install
```

## Environment setup

Copy `.env.example` to `.env.local` and add a server-side OpenAI API key:

```dotenv
OPENAI_API_KEY=your_api_key
OPENAI_IMAGE_MODEL=gpt-image-2.6-flare
OPENAI_TEXT_MODEL=gpt-6.2-sol
```

`OPENAI_API_KEY` is only read by Next.js server routes. Do not add a `NEXT_PUBLIC_` prefix. The image and text model names can be changed to models enabled for your OpenAI project. Without a key, the board flow remains usable with clearly labelled sample imagery; AI affirmations also remain optional.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Before publishing, check the app with:

```bash
npm run typecheck
npm run lint
npm run build
```

## Data and privacy

Answers and board metadata are stored in this browser. Photo and generated-image blobs are stored in IndexedDB instead of `localStorage`. Choosing AI generation sends relevant answers to the server-side AI route. Uploaded reference photos are sent only after the user selects that option and confirms they have permission to use the photo. When a board is deleted, its image blobs are removed unless another saved board or the current draft still references them.

The included rate limiter is in-memory and works per running server instance. For high-traffic multi-instance deployments, place a shared rate limit in front of the AI routes (for example, a managed Redis or edge rate-limiting service).

## GitHub publishing

From this project folder:

```bash
git init
git add .
git commit -m "Build VisionCraft AI"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/visioncraft-ai.git
git push -u origin main
```

`.gitignore` excludes `.env*` files while keeping `.env.example`, plus build output and installed packages. Create the GitHub repository first and replace the remote URL above with its URL.

## Vercel deployment

1. Import the GitHub repository into Vercel.
2. Keep the default Next.js build settings (`npm run build`, output directory managed by Next.js).
3. Add `OPENAI_API_KEY`, `OPENAI_IMAGE_MODEL` and `OPENAI_TEXT_MODEL` in the Vercel project’s Environment Variables settings for each environment you use.
4. Deploy. The app uses Next.js Node.js API routes for AI requests; no separate server is required.
5. Verify the deployed flow with a small board before sharing it. Image generation requires OpenAI API access and is billed separately by OpenAI.

## Project structure

```text
src/
  app/                 App Router pages and AI routes
  components/          Layout, questionnaire, preferences and board UI
  constants/            Question content
  lib/                  AI prompts, storage, validation and utilities
  types/                Shared application types
```
