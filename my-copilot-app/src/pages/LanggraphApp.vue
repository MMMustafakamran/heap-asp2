<script setup lang="ts">
// Agent Spec LangGraph page, step 2 "Scaffold and connect the UI": "follow the instructions in the quickstart"
// (the Vue quickstart), so this is the Vue quickstart's src/App.vue verbatim. The page's UI step is
// Next.js only (pnpm dev, http://localhost:3000) and shows no Vue runtime for the agent (FINDINGS.md #9).
import { CopilotKitProvider, CopilotChat } from "@copilotkit/vue/v2";
</script>

<template>
  <!-- CHANGED: runtime-url -> harness page runtime 8362 /langgraph: an HttpAgent to the page's backend/app.py
       (8361 /langgraph/). The quickstart's server.ts registers BuiltInAgent only, which would bypass the agent. -->
  <CopilotKitProvider
    runtime-url="http://localhost:8362/langgraph/api/copilotkit"
  >
    <div style="height: 100vh">
      <CopilotChat />
    </div>
  </CopilotKitProvider>
</template>
