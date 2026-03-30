async function waitForQuietPage(page, timeout = 15000) {
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
}

async function fillFirstAvailable(page, selectors, value) {
  for (const selector of selectors) {
    try {
      const locator = page.locator(selector).first();
      if ((await locator.count()) === 0) {
        continue;
      }

      await locator.fill(value, { timeout: 3000 });
      return selector;
    } catch (error) {
      // Try the next selector.
    }
  }

  return null;
}

async function clickFirstAvailable(page, selectors) {
  for (const selector of selectors) {
    try {
      const locator = page.locator(selector).first();
      if ((await locator.count()) === 0) {
        continue;
      }

      await locator.click({ timeout: 3000 });
      return selector;
    } catch (error) {
      // Try the next selector.
    }
  }

  return null;
}

async function maybeSelectTenant(page, tenantName) {
  if (!tenantName) {
    return { selected: false, selector: null };
  }

  const selector = await clickFirstAvailable(page, [
    `text=${tenantName}`,
    `button:has-text("${tenantName}")`,
    `[data-value="${tenantName}"]`,
    `[role="option"]:has-text("${tenantName}")`,
  ]);

  if (selector) {
    await page.waitForTimeout(1500);
    await waitForQuietPage(page);
  }

  return { selected: Boolean(selector), selector };
}

async function login(page, config, options = {}) {
  await page.goto(config.appLoginUrl, { waitUntil: 'load', timeout: 45000 });
  await waitForQuietPage(page);
  await page.waitForTimeout(1000);

  const emailSelector = await fillFirstAvailable(page, [
    'input[type="email"]',
    'input[name="email"]',
    'input[id*="email"]',
    'input[placeholder*="email" i]',
    'input[autocomplete="email"]',
  ], config.appLoginEmail);

  const passwordSelector = await fillFirstAvailable(page, [
    'input[type="password"]',
    'input[name="password"]',
    'input[id*="password"]',
    'input[autocomplete="current-password"]',
  ], config.appLoginPassword);

  if (!emailSelector || !passwordSelector) {
    throw new Error('Could not find standard login form fields.');
  }

  const submitSelector = await clickFirstAvailable(page, [
    'button[type="submit"]',
    'input[type="submit"]',
    'button:has-text("Sign In")',
    'button:has-text("Sign in")',
    'button:has-text("Log In")',
    'button:has-text("Login")',
    '[role="button"]:has-text("Sign In")',
  ]);

  if (!submitSelector) {
    await page.keyboard.press('Enter');
  }

  await page.waitForTimeout(3000);
  await waitForQuietPage(page);

  const tenantResult = await maybeSelectTenant(page, config.appTenant);

  if (options.screenshotPath) {
    await page.screenshot({ path: options.screenshotPath, fullPage: true });
  }

  const title = await page.title().catch(() => '');
  const textSample = await page.locator('body').innerText().catch(() => '');

  return {
    emailSelector,
    passwordSelector,
    submitSelector: submitSelector || 'keyboard:Enter',
    tenantSelected: tenantResult.selected,
    tenantSelector: tenantResult.selector,
    finalUrl: page.url(),
    title,
    textSample: textSample.slice(0, 1000),
  };
}

async function collectPageInventory(page) {
  return page.evaluate(() => {
    const text = (value) => (value || '').replace(/\s+/g, ' ').trim();

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4'))
      .map((node) => ({
        tag: node.tagName,
        text: text(node.textContent).slice(0, 160),
      }))
      .filter((item) => item.text);

    const inputs = Array.from(document.querySelectorAll('input, textarea, select'))
      .map((node) => ({
        tag: node.tagName,
        type: node.getAttribute('type') || node.tagName.toLowerCase(),
        name: node.getAttribute('name') || '',
        id: node.id || '',
        placeholder: node.getAttribute('placeholder') || '',
        label:
          node.getAttribute('aria-label') ||
          node.getAttribute('name') ||
          node.getAttribute('placeholder') ||
          '',
      }))
      .slice(0, 100);

    const buttons = Array.from(document.querySelectorAll('button, [role="button"], input[type="submit"]'))
      .map((node) => ({
        tag: node.tagName,
        text: text(node.textContent || node.value).slice(0, 160),
        ariaLabel: node.getAttribute('aria-label') || '',
        disabled: Boolean(node.disabled),
      }))
      .filter((item) => item.text || item.ariaLabel)
      .slice(0, 100);

    const links = Array.from(document.querySelectorAll('a[href]'))
      .map((node) => ({
        text: text(node.textContent).slice(0, 160),
        href: node.href,
      }))
      .filter((item) => item.href)
      .slice(0, 100);

    return {
      url: window.location.href,
      title: document.title,
      headings,
      inputs,
      buttons,
      links,
      bodyTextSample: text(document.body.innerText).slice(0, 2000),
    };
  });
}

module.exports = {
  collectPageInventory,
  login,
  waitForQuietPage,
};
