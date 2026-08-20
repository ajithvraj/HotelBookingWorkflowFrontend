# AGENTS — AI agent guidance for this repo

Purpose: Provide concise, actionable guidance so AI coding agents can run the dev server and open a specific browser for manual testing ("Live Server Custom Browser"). Keep links to existing docs; avoid duplicating README content.

1. Quick links
- Project README: [README.md](README.md)
- Vite config: [vite.config.js](vite.config.js)
- Package manifest: [package.json](package.json)

2. Goals for agents
- Run the dev server reliably.
- Open the running app in a specific browser (custom browser) for manual QA.
- Explain platform-specific steps (Windows vs macOS/Linux) when needed.

3. How to run (discovered commands)
- Start dev server: `npm run dev` (runs Vite). See [package.json](package.json) for scripts.

4. Live Server / Custom Browser guidance

- VS Code Live Server extension (if used): set `liveServer.settings.CustomBrowser` in VS Code settings (workspace or user). Example (workspace `.vscode/settings.json`):

  {
    "liveServer.settings.CustomBrowser": "chrome"
  }

- Vite dev server: Vite does not provide a single `BROWSER` env cross-platform. Use one of these concise approaches depending on platform and preference:

  - Windows (cmd): run the dev server then open Chrome via `start` (works in npm scripts):

    "dev:chrome": "start chrome http://localhost:5173 && vite"

  - Cross-platform (recommended): install `open-cli` as a devDependency and add a script that starts Vite and opens the browser. Example:

    "dev:open": "vite & npx open-cli http://localhost:5173 -a 'Google Chrome'"

    - On Windows PowerShell, use `Start-Process` or `npx open-cli` for the appropriate app name.

  - Node-controlled approach: if deterministic ordering is required, agents can run `npm run dev` and then call a small script (or `npx open-cli`) to open the browser after the server is ready.

5. Agent behavior checklist
- Prefer `npm run dev` as the canonical start command (see [package.json](package.json)).
- When asked to open a specific browser, explain OS-specific commands and include example npm scripts above.
- If modifying workspace settings, add changes to `.vscode/settings.json` only (workspace-scoped) and reference this AGENTS.md.

6. Notes & links for maintainers
- Env variables use the `VITE_` prefix; do not expose secrets in client code. See [src/services/api.js](src/services/api.js#L1-L10) for examples.
- For more extensive onboarding or automation (CI, headless tests), consider adding a `test` script and a small `tools/open-dev.js` helper that waits for the server and opens the browser.

---
If you'd like, I can: 1) add the `.vscode/settings.json` workspace file to set `liveServer.settings.CustomBrowser`, or 2) add `open-cli` and an example `dev:open` script. Which next?
