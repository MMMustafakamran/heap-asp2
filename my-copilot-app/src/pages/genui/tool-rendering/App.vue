<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import AgentExperience from "./components/AgentExperience.vue";
</script>

<template>
  <!-- CHANGED: doc runtime-url="/api/copilotkit" 404s on Vite; harness page runtime 8362 /tool-rendering = the page's agent.py (8361 /tool-rendering/langgraph/path_to_my_agent). -->
  <CopilotKitProvider runtime-url="http://localhost:8362/tool-rendering/api/copilotkit"><AgentExperience /></CopilotKitProvider>
</template>
