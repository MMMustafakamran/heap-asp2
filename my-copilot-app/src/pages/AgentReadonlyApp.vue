<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import WorkspaceContext from "../components/interact/readonly/WorkspaceContext.vue"; // HARNESS: path (doc: ./components/WorkspaceContext.vue)
</script>

<template>
  <!-- CHANGED: runtime-url -> harness page runtime 8362 (doc: /api/copilotkit). The page shows no backend: "default" = the LangGraph page's Agent Spec agent (8361 /langgraph/; the page shows no Agent Spec backend) -->
  <CopilotKitProvider runtime-url="http://localhost:8362/api/copilotkit">
    <WorkspaceContext />
    <CopilotChat />
  </CopilotKitProvider>
</template>
