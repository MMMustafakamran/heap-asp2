/** Page group "genui": per-page handlers (page id -> handler). Finding notes are added for every page in index.ts. */
import { type PageActionHandler } from '../core/types';
import { sendPrompt } from '../core/actions';

/** Wait for a rendered card (selector) instead of an assistant text message. */
const runCardReply =
  (selector: string, what: string, timeoutMs = 90_000): PageActionHandler =>
  async (page, config, _root, ctx) => {
    await sendPrompt(page, config.prompt ?? '', { timeoutMs: 20_000 });
    const ok = await page
      .locator(selector)
      .first()
      .waitFor({ state: 'visible', timeout: timeoutMs })
      .then(() => true)
      .catch(() => false);
    if (!ok) ctx.fail(`No ${what} rendered for the prompt`);
    await page.waitForTimeout(8000);
  };

export const ACTIONS_GENUI: Record<string, PageActionHandler> = {
  // Components as Tools: the doc's WeatherCard.vue renders <article><strong>city</strong><p>21° · Sunny</p>.
  'tool-based': runCardReply('article:has(strong):has(p:has-text("°"))', 'weather card'),
  // MCP Apps: the MCPAppsActivityRenderer shows the app as a sandboxed iframe.
  'mcp-apps': runCardReply('iframe', 'MCP app iframe', 120_000),
};
