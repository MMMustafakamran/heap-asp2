<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
</script>

<template>
  <!-- CHANGED: doc runtime-url="/api/copilotkit" 404s on Vite; harness page runtime 8362 /mcp-apps = the doc's mcpApps block, "default" = the LangGraph page's Agent Spec agent (8361 /langgraph/; the page shows no Agent Spec backend) -->
  <CopilotKitProvider runtime-url="http://localhost:8362/mcp-apps/api/copilotkit">
    <main style="height: 100dvh"><CopilotChat /></main>
  </CopilotKitProvider>
</template>
