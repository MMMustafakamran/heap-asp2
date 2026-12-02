# FINDINGS: Agent Spec, Vue

Open doc defects on the Vue section of the Agent Spec docs (Vue 3 + Vite frontend, Agent Spec Python backend). Built 2026-12-02 without a local probe (owner): statuses are anchored on the QA team's testing doc; entries with no team row come from the doc and the published adapter source (`ag_ui_agentspec`), to be confirmed by the first CI run.

Stack: @copilotkit/vue 1.91.0, @copilotkit/runtime 1.91.0 (npm latest), @ag-ui/client 1.0.5, vue 3.5.46, vite 8.3.8, zod 4.6.7 · ag-ui-agent-spec 0.2.0, pyagentspec 26.3.1, langgraph 1.2.24, wayflowcore 26.1.2, fastapi 0.165.0, uvicorn 0.55.0 (backend/uv.lock) · Python 3.13.15, Node 26.7.0, npm 12.0.2 · Windows 11 Pro · docs https://docs.copilotkit.ai/vue/agent-spec, snapshot 2026-12-02

## Dev blockers

### [MCP Apps](https://docs.copilotkit.ai/vue/agent-spec/generative-ui/mcp-apps)

**#2 The MCP server's tools never reach the Agent Spec agent, so no MCP app renders.**
- **Doc:** "Add your servers to `mcpApps.servers` on the runtime. The runtime adds the MCP Apps middleware to every registered agent." / "Ask the agent to use a tool from your MCP server. The tool's UI appears in the chat as an iframe." No Agent Spec note on the page.
- **Result (expected):** the agent answers in text and no iframe shows. `MCPAppsMiddleware` adds the MCP tools to `RunAgentInput.tools` (`{...input, tools: [...input.tools, ...mcpTools]}`), but `ag_ui_agentspec` runs the Agent Spec graph with the messages only (`runtimes/langgraph_runner.py`: `agent.astream({"messages": input_messages}, ...)`); `tools`, `context` and `state` of the run input are never read. The model never sees the Excalidraw tools.

### [Render agent state in your app](https://docs.copilotkit.ai/vue/agent-spec/shared-state/rendering-in-app)

**#4 The agent does not act on the state the app writes (already reported by the team on the React Native page, ⚠️; their React row is ✅).**
- **Doc:** "A click handler can push a new value that the agent reads on its next turn"; "Ask the agent to mark the prototype item as done. The item's `data-done` changes to `true` on the canvas without a page reload." Shared State, linked for "the same agent", says shared state is not available for Agent Spec; this page has no such note.
- **Result (expected):** the canvas renders, but `data-done` on "Build a prototype" stays `false`: the adapter never reads `RunAgentInput.state` and emits no state events.

### [Agent Read-Only Context](https://docs.copilotkit.ai/vue/agent-spec/shared-state/agent-readonly)

**#5 `useAgentContext` values never reach the Agent Spec agent (already reported by the team on the React and React Native pages, ❌).**
- **Doc:** "The agent sees them on every turn through the runtime's context injection" / "The Built-in Agent adds each entry to its system prompt. A Python LangGraph agent adds the entries through CopilotKitMiddleware." Nothing for Agent Spec.
- **Result (expected):** asked "Which workspace am I in right now?", the agent does not know "northstar". The adapter forwards no `RunAgentInput.context`.

### [HITL Overview](https://docs.copilotkit.ai/vue/agent-spec/human-in-the-loop)

**#6 No approval card: the page never gives the Agent its `ClientTool` goes into, and the docs' model fails every run that has a tool.**
- **Doc:** "Declare the same tool as a ClientTool in your Agent Spec config." / "Add offer_options_tool to the tools list of your Agent. The agent declares the tool, and the browser runs it." No `Agent` is shown. The Agent Spec step's frontend snippet is React (`page.tsx`, `@copilotkit/react-core/v2`), and the page's Vue Pattern 1 tool `schedule_meeting` has no `ClientTool`.
- **Error:** with the harness `Agent` (`backend/page_hitl/agent.py`, `ADDED:`, model `gpt-6-luna` as on the quickstart and Tool Call Rendering pages): `openai.BadRequestError: Error code: 400 - Function tools with reasoning_effort are not supported for gpt-6-luna in /v1/chat/completions.` The chat shows "Agent run failed"; no time picker renders (CI run 46874174785). Same 400 on React (heap-asp1 build check, 4/4).

### [Governed Action Approval UI](https://docs.copilotkit.ai/vue/agent-spec/human-in-the-loop/governed-actions)

**#8 No Agent Spec agent for the approval, and neither approval path works on Agent Spec as shown (already reported by the team on the React and React Native pages, ❌).**
- **Doc:** "Ask the agent to send an email. The approval card shows the action, its reference, and its arguments." The inline path needs an interrupt ("If your runtime can pause an agent run, model the approval as an interrupt"); the HITL Overview says Agent Spec agents have no interrupts. The tool-call path registers `approve_governed_action` with `useHumanInTheLoop`, which an Agent Spec agent only sees as a `ClientTool` in its config; the page shows no agent at all.
- **Result (expected):** no approval card shows; the agent replies in text.

## Minor notes

- **#1** Quickstart: the page sets up `BuiltInAgent` only ("Already have an agent? Do not use BuiltInAgent ... use your framework's quickstart for the runtime wiring"), but it is the Agent Spec Vue quickstart: no Agent Spec agent, no `HttpAgent` wiring. The Agent Spec endpoint is on the LangGraph / WayFlow pages, which the quickstart never links.
- **#3** Frontend Tools / Components as Tools (team ✅, to confirm on the first CI run): the pages register the tool in the browser only. The LangGraph / WayFlow pages and the HITL Overview say an Agent Spec frontend tool is a `ClientTool` in the Agent Spec config, and the adapter never reads `RunAgentInput.tools`, so `filter_incidents` / `show_weather` are expected never to be called. No `ClientTool` is added in the harness.
- **#7** Pausing the Agent for Input / Headless Interrupts: no Agent Spec notice on either page; only the HITL Overview says "Agent Spec agents have no interrupts, so `useInterrupt` does not apply" (N/A here).
- **#9** LangGraph / WayFlow: `backend/app.py` reads `agent.json`, which neither page gives (harness: `backend/make_agent_json.py`, `ADDED:`); the UI step is Next.js only (`pnpm dev`, "open `http://localhost:3000`") and points to the Vue quickstart, which registers `BuiltInAgent`, not the Agent Spec endpoint; "Check out the WayFlow / LangGraph runtime" links `/agent-spec/...` outside the Vue section.
- **#10** Tool Call Rendering: the banner says "Not available for agent-spec yet" while the page gives an Agent Spec step; `WeatherToolCard` reads `parameters.city` but the Agent Spec tool argument is `location` (empty card heading).
- **#11** WebMCP: `searchOrders()` (the reader's own app function) is never defined; stubbed in the harness.
- **#12** Prebuilt Components / Threads Drawer: `agent-id` "my-agent" / "support" that nothing registers.
- **#13** Slots: two different snippets are both titled `SupportChat.vue`.
- **#14** Headless Threads: `server.ts` uses `agent` and `verifyAppSession` without defining them.
- **#15** All pages: `runtime-url="/api/copilotkit"` 404s on Vite (no proxy shown; the quickstart's runtime is on its own origin).
- **#16** State Rendering / Shared State / State Streaming / Sub-agents: not available for Agent Spec (the pages say so; N/A, not tested).
- **#17** MCP Apps: `agents: { default: agent }` uses an undefined `agent`; the server URL is the `mcp.example.com` placeholder.

## Build-only
- **#18** `vue-tsc --build`: Governed Actions `z.record(z.unknown())` (zod 4 wants key and value schemas: "Expected 2-3 arguments, but got 1"); the doc's Vue render components don't type-check as `render` for `useHumanInTheLoop` (MeetingApproval `TimePickerCard`, GovernedActionTool `GovernedActionCard`) or `useRenderTool` (Tool Call Rendering `WeatherToolCard`). Vite dev runs them.
