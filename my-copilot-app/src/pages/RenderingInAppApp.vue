<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import Canvas from "../components/interact/rendering/Canvas.vue"; // CHANGED: path (doc: ./components/Canvas.vue)
</script>

<template>
  <!-- CHANGED: runtime-url -> harness page runtime 8362 (doc: /api/copilotkit). The page shows no backend and says "the same agent" as Shared State, which has no Agent Spec agent either: "default" = the LangGraph page's Agent Spec agent (8361 /langgraph/; the page shows no Agent Spec backend) -->
  <CopilotKitProvider runtime-url="http://localhost:8362/shared-state-rendering/api/copilotkit">
    <div class="app-shell">
      <Canvas />
      <CopilotChat />
    </div>
  </CopilotKitProvider>
</template>
