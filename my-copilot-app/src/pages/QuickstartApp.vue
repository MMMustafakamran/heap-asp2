<script setup lang="ts">
// Vue quickstart src/App.vue, verbatim (runtime: my-copilot-app/server.ts, BuiltInAgent, as the page says; FINDINGS.md #1).
import { CopilotKitProvider, CopilotChat } from "@copilotkit/vue/v2";
</script>

<template>
  <!-- CHANGED: runtime port 8200 -> 8360 (server.ts via its PORT override, QA-RULES §4) -->
  <CopilotKitProvider
    runtime-url="http://localhost:8360/api/copilotkit"
  >
    <div style="height: 100vh">
      <CopilotChat />
    </div>
  </CopilotKitProvider>
</template>
