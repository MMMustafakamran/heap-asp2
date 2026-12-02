<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import AgentExperience from "./components/AgentExperience.vue";
</script>

<template>
  <!-- CHANGED: doc runtime-url="/api/copilotkit" 404s on Vite (no proxy shown); harness page runtime 8362, "default" = the LangGraph page's Agent Spec agent (8361 /langgraph/; the page shows no Agent Spec backend) -->
  <CopilotKitProvider runtime-url="http://localhost:8362/api/copilotkit">
    <AgentExperience />
  </CopilotKitProvider>
</template>
