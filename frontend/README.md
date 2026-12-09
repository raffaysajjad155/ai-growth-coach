# AI Growth Coach frontend

The React 18 workspace connects to the AI Growth Coach FastAPI service and uses Supabase for email and password authentication.

## Local development

Use Node 22.12 or later and open a terminal in the frontend directory.

1. Run `npm ci` to install the locked dependencies.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` in `.env.local`. Use the project's publishable or anon key. These variables are included in the browser build.
3. Optionally set `VITE_API_BASE` to your backend URL. It defaults to https://ai-growth-coach.onrender.com.
4. Run `npm run dev`. Restart Vite after changing environment variables.

## Build and deploy

Run `npm run lint -- --max-warnings=0` and `npm run build`. On Vercel select the `frontend` root directory and the Vite preset. The build command is `npm run build` and the output directory is `dist`. Set the same Vite environment variables before building. The API's CORS settings must include the deployed frontend origin.

## Interaction notes

Use the arrow keys, Home, and End to navigate the workspace tabs. In the editor, Tab inserts two spaces. Press Escape followed by Tab to leave the editor. Community vote counts show votes cast in the current browser session. A titled reading recommendation opens a search when the backend does not supply a URL.
