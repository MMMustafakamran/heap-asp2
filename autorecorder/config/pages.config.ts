/**
 * Pages of https://docs.copilotkit.ai/vue/agent-spec under test. One Vite app (5360), one root per route
 * (my-copilot-app/src/App.vue). Quickstart: its own server.ts verbatim (BuiltInAgent, 8360). Other pages:
 * my-copilot-app/server.pages.ts (8362), HttpAgents to this repo's Agent Spec agents (backend/main.py, 8361).
 * Pages the docs mark "not available for Agent Spec" are N/A in assignment.json and have no entry here.
 */
import { definePages } from '../core/types';
import { PAGES_CHAT } from './pages-chat';
import { PAGES_GENUI } from './pages-genui';
import { PAGES_INTERACT } from './pages-interact';

export const SKIP_RECORDING: Record<string, string> = {};

export const PAGES = definePages([
  {
    id: 'quickstart',
    name: 'Quickstart (Vue)',
    videoName: 'Quickstart',
    videoFile: '01-Quickstart',
    docPath: '',
    route: '/',
    ideFile: 'my-copilot-app/server.ts',
    startLine: 1,
    endLine: 26,
    extraTabs: [
      { filePath: 'my-copilot-app/src/main.ts', startLine: 1, endLine: 5 },
      { filePath: 'my-copilot-app/src/pages/QuickstartApp.vue', startLine: 1, endLine: 15 },
    ],
    prompt: 'Tell me in one sentence what this app can do.',
    waitAfterPromptMs: 3000,
  },
  ...PAGES_CHAT,
  ...PAGES_GENUI,
  ...PAGES_INTERACT,
]);
