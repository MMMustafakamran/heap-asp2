# Tool Call Rendering

> Render your agent's tool calls with custom UI components.

> **Not available for agent-spec yet.** The code on this page comes from the showcase's `tool-rendering` demo, and agent-spec doesn't have it yet. See this page for [CopilotKit's Built-in Agent](/vue/generative-ui/tool-rendering), [LangChain (Python)](/vue/langgraph-python/generative-ui/tool-rendering), [LangChain (JavaScript)](/vue/langgraph-typescript/generative-ui/tool-rendering).

## What is this? [#what-is-this]

Tools are how an LLM invokes predefined, typically-deterministic functions. Tool rendering lets you decide how each of those tool calls appears in the chat. Instead of showing raw JSON, you register a Vue component that draws a branded card for the call (arguments, live status, and the eventual result). This is the **Generative UI** variant CopilotKit calls **tool rendering**.

## When should I use this? [#when-should-i-use-this]

Render tool calls when you want to:

- Show users exactly what tools the agent is invoking and with what arguments
- Display live progress indicators while a tool executes
- Render rich, polished results once a tool completes
- Give tool-heavy agents a transparent, on-brand chat experience

## Default tool rendering (zero-config) [#default-tool-rendering-zero-config]

The simplest entry point is `useDefaultRenderTool()` with no arguments. CopilotKit registers its built-in default renderer as the `*` wildcard: every tool call renders as a status card (tool name, live **Running → Done** state, collapsible arguments/result) without you writing any UI.

Without this composable, CopilotKit has no `*` renderer and tool calls are not shown. The user only sees the assistant's final text summary.

```vue title="src/components/AgentExperience.vue"
<script setup lang="ts">
import { CopilotChat, useDefaultRenderTool } from "@copilotkit/vue/v2";

useDefaultRenderTool();
</script>

<template><CopilotChat /></template>
```

## Custom catch-all [#custom-catch-all]

Once you want on-brand chrome, pass a `render` component or function to `useDefaultRenderTool`. It's a convenience wrapper around `useRenderTool({ name: "*", ... })`: one wildcard renderer handles every tool call, named or not.

```ts title="src/components/AgentExperience.vue"
useDefaultRenderTool({ render: BrandedToolCard });
```

## Per-tool renderers [#per-tool-renderers]

The most expressive path is one renderer per tool name. Each renderer receives the tool's parsed arguments, a live `status`, and, once the agent returns, the `result`.

1. Write the card component:

   ```vue title="src/components/WeatherToolCard.vue"
   <script setup lang="ts">
   defineProps<{
     parameters: { city?: string };
     status: "inProgress" | "executing" | "complete";
     result?: string;
   }>();
   </script>

   <template>
     <p v-if="status !== 'complete'">Checking {{ parameters.city ?? "…" }}</p>
     <article v-else>
       <strong>{{ parameters.city }}</strong>
       <pre>{{ result }}</pre>
     </article>
   </template>
   ```

2. Register it with `useRenderTool` in a component:

   ```vue title="src/components/AgentExperience.vue"
   <script setup lang="ts">
   import { z } from "zod";
   import { CopilotChat, useDefaultRenderTool, useRenderTool } from "@copilotkit/vue/v2";
   import WeatherToolCard from "./WeatherToolCard.vue";

   useRenderTool({
     name: "get_weather",
     parameters: z.object({ city: z.string() }),
     render: WeatherToolCard,
   });

   useDefaultRenderTool(); // wildcard fallback for every other tool
   </script>

   <template><CopilotChat /></template>
   ```

3. Mount that component under `CopilotKitProvider`:

   ```vue title="src/App.vue"
   <script setup lang="ts">
   import { CopilotKitProvider } from "@copilotkit/vue/v2";
   import AgentExperience from "./components/AgentExperience.vue";
   </script>

   <template>
     <CopilotKitProvider runtime-url="/api/copilotkit"><AgentExperience /></CopilotKitProvider>
   </template>
   ```

`parameters` is partial while arguments stream. Read required fields only after the status advances from `inProgress`. The result is a string when status is `complete`; parse it only if your backend deliberately returns a documented serialized shape.

<Callout type="info">
  The `name` you pass to `useRenderTool` must match the tool name the agent exposes. That is how CopilotKit routes the call to your component.
</Callout>

Per-tool renderers compose with a catch-all: named renderers claim the "interesting" tools and a wildcard handles everything else. The example registers the built-in wildcard after the named `get_weather` renderer.

If the renderer closes over reactive values, pass Vue watch sources as the second argument:

```ts
useRenderTool({ name: "get_weather", parameters, render: WeatherToolCard }, [locale]);
```

## The backend tool definition [#the-backend-tool-definition]

The frontend renderer only sees what the agent sends down. The matching backend must expose a tool named `get_weather`, return structured data, and let the frontend renderer with the same name paint the card. The Vue renderer does not create or execute that backend tool.

<Steps>
  <Step>
    ### Give your Agent Spec agent a tool to call

    Open Agent Spec has no live demo on this page yet, so the backend code
    above does not show for it. In Agent Spec, a backend tool is a
    `ServerTool` in the agent config. `AgentSpecAgent` runs it through the
    Python function you register under the same name in `tool_registry`:

    ```python title="agent.py"
    # Create the agent
    from pyagentspec.agent import Agent
    from pyagentspec.llms import OpenAiCompatibleConfig
    from pyagentspec.property import StringProperty
    from pyagentspec.tools import ServerTool
    from pyagentspec.serialization import AgentSpecSerializer

    llm = OpenAiCompatibleConfig(
        name="my_llm",
        model_id="gpt-6-luna",
        url="https://api.openai.com/v1",
    )
    weather_tool = ServerTool( # ServerTool are backend tools in Agent Spec
        name="get_weather",
        description="Get the weather for a given location.",
        inputs=[StringProperty(title="location", description="The location to get the weather forecast. Must be a city/town name.")],
        outputs=[StringProperty(title="weather_result")],
    )
    agent = Agent(
        name="my_agent",
        llm_config=llm,
        system_prompt="Based on the weather forecast result and the user input, write a response to the user",
        tools=[weather_tool],
        human_in_the_loop=True,
    )
    agentspec_json_config = AgentSpecSerializer().to_json(agent)

    async def get_weather(location: str = "Everywhere ever") -> str:
        """Get the weather for a given location. Ensure location is fully spelled out."""
        return f"The weather in {location} is sunny."

    # Start the server
    import uvicorn
    from fastapi import APIRouter, FastAPI
    from ag_ui_agentspec.agent import AgentSpecAgent
    from ag_ui_agentspec.endpoint import add_agentspec_fastapi_endpoint


    runtime = "langgraph" # you can also choose "wayflow"
    router = APIRouter()
    add_agentspec_fastapi_endpoint(
        app=router,
        agentspec_agent=AgentSpecAgent(
            agentspec_json_config,
            runtime=runtime,
            tool_registry={"get_weather": get_weather},
        ),
        path=f"/{runtime}/path_to_my_agent",
    )
    app = FastAPI(title="Agent-Spec x AG-UI Examples - Backend Tool")
    app.include_router(router)

    if __name__ == "__main__":
        uvicorn.run(app, host="0.0.0.0", port=8000)
    ```

    Three names must match: the `ServerTool` name, the `tool_registry` key,
    and the `name` you pass to `useRenderTool` (`get_weather` here). A
    renderer with a different name never shows its card.

  </Step>
</Steps>

<IntegrationGrid path="generative-ui/tool-rendering" />
