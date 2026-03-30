const path = require('path');
const { chromium } = require('playwright');

const { createRunDir, resolveConfig, writeJson } = require('./lib/runtime');
const { login } = require('./lib/playwright-helpers');

async function main() {
  const config = resolveConfig();
  const runDir = createRunDir('login-smoke');
  const screenshotPath = path.join(runDir, 'login-confirmed.png');
  const summaryPath = path.join(runDir, 'summary.json');

  const browser = await chromium.launch(config.browser);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    const loginResult = await login(page, config, { screenshotPath });

    writeJson(summaryPath, {
      status: 'ok',
      appBaseUrl: config.appBaseUrl,
      appLoginUrl: config.appLoginUrl,
      screenshotPath,
      runDir,
      login: loginResult,
    });

    console.log(`Login smoke test complete: ${runDir}`);
  } catch (error) {
    writeJson(summaryPath, {
      status: 'error',
      appBaseUrl: config.appBaseUrl,
      appLoginUrl: config.appLoginUrl,
      runDir,
      message: error.message,
    });

    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
