#!/usr/bin/env node
/**
 * Accessibility gate for the splash.
 *
 * Runs axe-core over the built site in a real browser and fails non-zero if any WCAG A/AA violation is reported. A
 * harness rather than an eyeball because the page's whole design is a mask over artwork and a row of icon targets —
 * both are the kind of thing that looks fine and fails a check.
 *
 * Usage:
 *   npm run build && npm run a11y
 *
 * It serves the production build itself on a spare port, so it needs no server running. Point `A11Y_URL` at anything
 * else to check a deployed build instead.
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const PORT = Number(process.env.A11Y_PORT ?? 3456);
const URL = process.env.A11Y_URL ?? `http://127.0.0.1:${PORT}/`;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
/** Desktop and phone widths, because the target row wraps and the mask box changes shape with the viewport. */
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone', width: 390, height: 844 },
];

/** @returns {Promise<import('node:child_process').ChildProcess | null>} */
async function serve() {
  if (process.env.A11Y_URL) return null;
  const child = spawn('npx', ['next', 'start', '--port', String(PORT)], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NODE_ENV: 'production' },
  });
  // Wait for the port to answer rather than assuming a fixed start-up time.
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(URL);
      if (response.ok) return child;
    } catch {
      /* not listening yet */
    }
    await sleep(250);
  }
  child.kill();
  throw new Error(`next start did not answer on ${URL} within 15s`);
}

function summarise(violations) {
  return violations
    .map((violation) => {
      const nodes = violation.nodes
        .map((node) => `      ${node.target.join(' ')}\n        ${node.failureSummary ?? ''}`)
        .join('\n');
      return `  ${violation.id} (${violation.impact ?? 'unknown'})\n    ${violation.help}\n${nodes}`;
    })
    .join('\n\n');
}

const server = await serve();
const browser = await chromium.launch();
let failed = false;

try {
  for (const viewport of VIEWPORTS) {
    // axe-core needs a context-owned page, not one opened straight from the browser.
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto(URL, { waitUntil: 'load' });

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const { violations } = results;

    if (violations.length === 0) {
      console.log(`✓ ${viewport.name} (${viewport.width}×${viewport.height}): no violations`);
    } else {
      failed = true;
      console.error(
        `✗ ${viewport.name} (${viewport.width}×${viewport.height}): ${violations.length} violation type(s)\n\n${summarise(violations)}\n`,
      );
    }

    // axe cannot judge these, so check them directly: the icon links are a row of glyphs that must be nameable and
    // thumb-sized, and the mask must stay out of the accessibility tree.
    const audit = await page.evaluate(() => {
      const links = [...document.querySelectorAll('nav[aria-label] a')].map((link) => {
        const box = link.getBoundingClientRect();
        return {
          text: link.textContent?.trim() ?? '',
          label: link.getAttribute('aria-label'),
          width: Math.round(box.width),
          height: Math.round(box.height),
        };
      });
      const mask = document.querySelector('.splash-window');
      return {
        links,
        maskHidden: mask?.parentElement?.getAttribute('aria-hidden') === 'true',
        headings: [...document.querySelectorAll('h1')].map((h) => h.textContent?.trim() ?? ''),
      };
    });

    const problems = [];
    for (const link of audit.links) {
      if (!link.text && !link.label) problems.push(`icon link with no accessible name: ${JSON.stringify(link)}`);
      if (link.width < 48 || link.height < 48) {
        problems.push(`tap target under 48×48: "${link.text}" ${link.width}×${link.height}`);
      }
    }
    if (!audit.maskHidden) problems.push('the masked cover is not aria-hidden');
    if (audit.headings.length !== 1 || audit.headings[0] !== 'F*Choir') {
      problems.push(`expected exactly one <h1> reading "F*Choir", got ${JSON.stringify(audit.headings)}`);
    }

    if (problems.length === 0) {
      console.log(`  ${audit.links.length} labelled icon links, all ≥48×48; mask hidden; one h1`);
    } else {
      failed = true;
      for (const problem of problems) console.error(`✗ ${viewport.name}: ${problem}`);
    }

    await context.close();
  }
} finally {
  await browser.close();
  server?.kill();
}

process.exit(failed ? 1 : 0);
