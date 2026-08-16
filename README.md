# Tailor — AI resume builder

A free resume builder that tailors your resume to a specific job description.

## What's in here
- `index.html` — the whole frontend (form, AI results, printable resume)
- `api/tailor.js` — a serverless function that calls the Anthropic API using a key stored on the server, never in the browser
- `package.json` — minimal project file (no dependencies needed)

## Deploy it (Vercel, free tier)

1. **Push this folder to a GitHub repo.**
   ```
   git init
   git add .
   git commit -m "Tailor resume builder"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Import the repo on [vercel.com](https://vercel.com).**
   - Sign in with GitHub, click "Add New… → Project", select this repo.
   - Framework preset: choose "Other" (no build step needed).
   - Leave build/output settings blank — Vercel will serve `index.html` as-is and auto-detect `api/tailor.js` as a serverless function.

3. **Add your API key as an environment variable.**
   - In the Vercel project → Settings → Environment Variables.
   - Add `NVIDIA_API_KEY` = your key from [build.nvidia.com](https://build.nvidia.com) (starts with `nvapi-`).
   - Redeploy after adding it (Vercel prompts you to).

   The backend calls NVIDIA NIM's hosted `meta/llama-3.3-70b-instruct` model. NVIDIA's developer program includes a recurring allowance of free request credits, so this can run at no cost within that allowance.

4. **Done.** Your app is live at `your-project.vercel.app` — anyone can use it without needing their own API key.

## Cost control (important before sharing widely)

Every "Run the match" click costs a few cents in API usage, billed to your key. Before sharing the link broadly:
- Set a spending limit on your Anthropic account (console.anthropic.com → billing).
- Consider adding simple rate limiting in `api/tailor.js` (e.g. by IP, using a service like Upstash Redis) if you expect real traffic — the current version has none.

## Local testing

Vercel's CLI can run this locally with the serverless function working:
```
npm i -g vercel
vercel dev
```
This spins up `index.html` and `api/tailor.js` together on `localhost`, so you can test before deploying.
