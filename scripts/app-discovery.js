const path = require('path');
const { chromium } = require('playwright');

const {
  createRunDir,
  resolveConfig,
  sanitizeFilePart,
  writeJson,
} = require('./lib/runtime');
const {
  collectPageInventory,
  login,
  waitForQuietPage,
} = require('./lib/playwright-helpers');

function resolveTargetUrl(appBaseUrl, target) {
  if (/^https?:\/\//i.test(target)) {
    return target;
  }

  return new URL(target, appBaseUrl).toString();
}

async function main() {
  const config = resolveConfig();
  const runDir = createRunDir('discovery');
  const browser = await chromium.launch(config.browser);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await login(page, config, {
      screenshotPath: path.join(runDir, 'login-confirmed.png'),
    });

    const pages = [];

    for (const [index, target] of config.discoveryPaths.entries()) {
      const url = resolveTargetUrl(config.appBaseUrl, target);
      const label = sanitizeFilePart(target === '/' ? 'root' : target);
      const baseName = `${String(index + 1).padStart(2, '0')}-${label}`;

      await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      await waitForQuietPage(page);
      await page.waitForTimeout(750);

      const inventory = await collectPageInventory(page);
      const screenshotPath = path.join(runDir, `${baseName}.png`);
      const jsonPath = path.join(runDir, `${baseName}.json`);

      await page.screenshot({ path: screenshotPath, fullPage: true });
      writeJson(jsonPath, inventory);

      pages.push({
        target,
        url,
        screenshotPath,
        jsonPath,
        title: inventory.title,
        headingCount: inventory.headings.length,
        inputCount: inventory.inputs.length,
        buttonCount: inventory.buttons.length,
        linkCount: inventory.links.length,
      });
    }

    writeJson(path.join(runDir, 'index.json'), {
      status: 'ok',
      appBaseUrl: config.appBaseUrl,
      discoveryPaths: config.discoveryPaths,
      pages,
    });

    console.log(`Discovery run complete: ${runDir}`);
  } finally {
    await context.close();
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
