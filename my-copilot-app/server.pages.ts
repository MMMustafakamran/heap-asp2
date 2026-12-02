// HARNESS: not from the docs. Per-page Copilot Runtimes on :8362, one CopilotRuntime per path prefix
// (/<prefix>/api/copilotkit), built like the Vue quickstart's server.ts (createCopilotNodeListener, cors: true)
// but with an HttpAgent to this repo's Agent Spec agents (backend/main.py, :8361) instead of BuiltInAgent.
// The Vue quickstart registers only BuiltInAgent and no Agent Spec page shows Vue runtime wiring for an
// Agent Spec endpoint (FINDINGS.md #1, #9), so this wiring is the harness's. The quickstart route keeps the
// doc's own server.ts on :8360.
//   ""                    default                    -> /langgraph/ (LangGraph page's agent: the guide pages
//                                                       show no Agent Spec backend of their own)
//   /chat                 default + my-agent         -> /langgraph/ (Prebuilt Components, Slots, Headless UI)
//   /threads              Headless Threads step-1 server.ts (Intelligence), also Threads Drawer
//   /tool-rendering       default                    -> Tool Call Rendering page's agent.py
//   /hitl                 default                    -> HITL Overview page's ClientTool agent
//   /mcp-apps             default + the MCP Apps page's mcpApps block -> /langgraph/
//   /shared-state-rendering default                  -> /langgraph/
//   /langgraph, /wayflow  default                    -> the LangGraph / WayFlow page's backend/app.py
import { createServer } from "node:http";
import { HttpAgent } from "@ag-ui/client";
import { CopilotKitIntelligence, CopilotRuntime } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";

try {
  process.loadEnvFile(".env.intelligence"); // HARNESS: local key file (gitignored); CI passes the env var
} catch {}

const A = process.env.AGENT_URL ?? "http://localhost:8361"; // HARNESS: doc's agent port 8000 -> 8361
const http = (path: string) => new HttpAgent({ url: `${A}${path}` });
const LANGGRAPH = "/langgraph/";

const runtimes: Record<string, CopilotRuntime> = {
  "": new CopilotRuntime({ agents: { default: http(LANGGRAPH) } }),
  "/chat": new CopilotRuntime({ agents: { default: http(LANGGRAPH), "my-agent": http(LANGGRAPH) } }),
  "/tool-rendering": new CopilotRuntime({
    agents: { default: http("/tool-rendering/langgraph/path_to_my_agent") },
  }),
  "/hitl": new CopilotRuntime({ agents: { default: http("/hitl/") } }),
  "/shared-state-rendering": new CopilotRuntime({ agents: { default: http(LANGGRAPH) } }),
  "/langgraph": new CopilotRuntime({ agents: { default: http(LANGGRAPH) } }),
  "/wayflow": new CopilotRuntime({ agents: { default: http("/wayflow/") } }),
};

{
  const agent = http(LANGGRAPH); // HARNESS: the MCP Apps server.ts uses an `agent` it never defines
  // --- MCP Apps doc, server.ts (verbatim apart from HARNESS lines) ---
  const runtime = new CopilotRuntime({
    agents: { default: agent },
    mcpApps: {
      servers: [
        {
          type: "http",
          url: process.env.MCP_URL ?? "https://mcp.excalidraw.com/mcp", // CHANGED: doc placeholder https://mcp.example.com/mcp; Excalidraw is the page's own example server
          serverId: "support-tools",
        },
      ],
    },
  });
  // --- end doc ---
  runtimes["/mcp-apps"] = runtime;
}

const agent = http(LANGGRAPH); // HARNESS: the Headless Threads server.ts uses an undefined `agent`

async function verifyAppSession(_request: Request) {
  return { user: { id: "asp-vue-qa-user", name: "Agent Spec Vue QA" } }; // HARNESS: never defined on the page; no auth here
}

// Only with a key: a missing key must not crash the shared runtime for the other pages.
if (process.env.CPK_INTELLIGENCE_API_KEY) {
  // --- Headless Threads doc, step 1 server.ts (verbatim apart from HARNESS lines) ---
  const runtime = new CopilotRuntime({
    agents: {
      default: agent,
      support: agent, // HARNESS: Threads Drawer's agent-id="support", never registered
      "my-agent": agent, // HARNESS: Headless Threads' agent-id="my-agent"; server.ts registers only `default`
    },
    intelligence: new CopilotKitIntelligence({
      apiKey: process.env.CPK_INTELLIGENCE_API_KEY!,
    }),
    identifyUser: async (request) => {
      const session = await verifyAppSession(request);
      if (!session?.user) throw new Error("Unauthorized");
      return { id: session.user.id, name: session.user.name };
    },
    // Each new thread is named from its first user message.
    // For a short title from a model, pass { model: "openai/gpt-5-mini" }.
    // Set to false to disable:
    // generateThreadNames: false,
    // lockTtlSeconds: 20,
    // lockHeartbeatIntervalSeconds: 15,
    // lockKeyPrefix: "my-app",
  });
  // --- end doc ---
  runtimes["/threads"] = runtime;
} else {
  console.warn("[server.pages] CPK_INTELLIGENCE_API_KEY not set: /threads runtime not mounted");
}

const listeners = Object.entries(runtimes)
  .sort((a, b) => b[0].length - a[0].length)
  .map(([prefix, runtime]) => ({
    prefix,
    listener: createCopilotNodeListener({ runtime, basePath: `${prefix}/api/copilotkit`, cors: true }),
  }));

const port = Number(process.env.PORT ?? 8362);

createServer((req, res) => {
  if (req.url === "/") {
    res.writeHead(200).end(`page runtimes: ${listeners.map((l) => l.prefix || "/").join(", ")}`); // health
    return;
  }
  const hit = listeners.find((l) => (req.url ?? "").startsWith(`${l.prefix}/api/copilotkit`));
  if (!hit) {
    res.statusCode = 404;
    res.end("HARNESS: no runtime for " + req.url);
    return;
  }
  return hit.listener(req, res);
}).listen(port, () => {
  console.log(`page runtimes listening on :${port}: ${listeners.map((l) => l.prefix || "/").join(", ")}`);
});
