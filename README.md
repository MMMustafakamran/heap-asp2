# heap-asp2

QA harness for the CopilotKit docs section https://docs.copilotkit.ai/vue/agent-spec (Vue 3 + Vite frontend, Agent Spec Python backend: `ag-ui-agent-spec` on LangGraph / WayFlow). Each doc page is implemented verbatim (HARNESS-marked edits only) and recorded as one clip. Open doc defects: [FINDINGS.md](FINDINGS.md). Page status: [assignment.json](assignment.json).

## Layout

- `my-copilot-app/` Vite app, one root per doc page (`src/App.vue` routes by path, `src/pages/<Page>App.vue`); `server.ts` the quickstart's runtime (8360), `server.pages.ts` per-page runtimes (8362)
- `backend/` Agent Spec agents (`uv`): `main.py` mounts each page's agent on 8361 (`/langgraph/`, `/wayflow/`, `/tool-rendering/...`, `/hitl/`)
- `autorecorder/` recorder; `narration/` scripts + saved audio; `doc-snapshot/` docs baseline; `.qa/` shared tooling (synced, don't edit)

## Run

```sh
cp .env.example backend/.env   # fill in OPENAI_API_KEY (CPK_INTELLIGENCE_API_KEY goes in my-copilot-app/.env.intelligence)
(cd backend && uv sync) && (cd my-copilot-app && npm install) && (cd autorecorder && npm ci)
bash start-all.sh               # 5360 Vite, 8360 quickstart runtime, 8361 Agent Spec agents, 8362 page runtimes
cd autorecorder && npm run record -- --pages=<id>
```
