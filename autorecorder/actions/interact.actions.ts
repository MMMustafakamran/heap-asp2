/** Page group "interact": per-page handlers (page id -> handler). Finding notes are added for every page in index.ts. */
import { type PageActionHandler } from '../core/types';
import { runStandardAction, sendPrompt } from '../core/actions';
import { sleep } from '../core/overlays/cursor';
import { glideClick, glideTo } from '../core/glide-click';

/** Send the prompt, then click the button the HITL card renders and let the run finish. */
const clickThrough = (button: RegExp | string, settleMs: number): PageActionHandler =>
  async (page, config, root, ctx) => {
    // The run pauses on the card, so no text reply comes before the click: send only, then click.
    void root;
    await sendPrompt(page, config.prompt ?? '', { timeoutMs: 20_000 });
    const btn = page.getByRole('button', { name: button }).first();
    try {
      await btn.waitFor({ state: 'visible', timeout: 60_000 });
    } catch {
      ctx.fail(`No "${String(button)}" button rendered.`);
      return;
    }
    await glideTo(page, btn, 1200);
    await glideClick(page, btn);
    await sleep(settleMs);
  };

export const ACTIONS_INTERACT: Record<string, PageActionHandler> = {
  hitl: clickThrough(/Tomorrow at 09:00/, 12_000),
  'governed-actions': clickThrough('Approve and run', 12_000),
  // FINDINGS.md #4: send the doc's step, then read data-done on the prototype item.
  'shared-state-rendering': async (page, config, root, ctx) => {
    await runStandardAction(page, config, root, ctx);
    const done = await page.locator('[data-done]').filter({ hasText: 'Build a prototype' }).first().getAttribute('data-done').catch(() => null);
    if (done !== 'true') ctx.fail(`"Build a prototype" data-done is ${done} after the agent was asked to mark it done.`);
  },
};
