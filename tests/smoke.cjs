const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

async function smoke() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const baseURL = 'http://localhost:3000';
  const errors = [];
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(15000);
    page.on('response', (r) => {
      if (r.status() >= 400) console.error(r.status(), r.url());
    });
    page.on('pageerror', (err) => {
      errors.push(err.message);
      console.error(err.message);
    });
    await page.route('https://**/*', (route) => route.abort());
    const button = (name) => page.getByRole('button', { name, exact: true });
    const checkWidth = async () =>
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        page.url(),
      );
    await page.goto('/');
    await checkWidth();
    assert.equal((await page.request.get('/favicon.svg')).status(), 200);
    await button('Menu').click();
    await page.keyboard.press('Escape');
    assert.equal(await button('Menu').getAttribute('aria-expanded'), 'false');
    await button('Nails').click();
    await page.locator('.menu-item').filter({ hasText: 'Manicure' }).click();
    await button('Register').click();
    const password = randomUUID();
    for (const [key, value] of Object.entries({
      name: 'Demo Visitor',
      email: randomUUID() + '@example.com',
      password,
      confirmPassword: password,
    })) {
      await page.locator('input[name=' + key + ']').fill(value);
    }
    await page.locator('button[type=submit]').click();
    await page.locator('.svc-row.sel').filter({ hasText: 'Manicure' }).waitFor();
    await page.getByLabel('Search services').fill('Pedicure');
    await page.locator('.svc-row').first().waitFor();
    assert.equal(await page.locator('.svc-row').count(), 1);
    await page.locator('.svc-row').filter({ hasText: 'Pedicure' }).click();
    await checkWidth();
    await page.locator('.step-actions button').click();
    await page.locator('input[type=date]').fill('2099-01-05');
    await button('10:00 AM').click();
    await checkWidth();
    await button('Continue').click();
    await button('Request appointment').click();
    await page.locator('.bkc').filter({ hasText: 'Manicure + Pedicure' }).first().waitFor();
    await checkWidth();
    await button('Edit').click();
    await page.locator('select').last().selectOption('1:00 PM');
    await button('Save Changes').click();
    await page.locator('.bkc').filter({ hasText: '1:00 PM' }).waitFor();
    page.on('dialog', (dialog) => dialog.accept());
    await button('Cancel').click();
    await page.locator('.bkc .badge').filter({ hasText: 'cancelled' }).waitFor();
    console.log('Mobile booking, edit and cancellation passed');
    if (process.env.SEED_ADMIN_PASSWORD) {
      await page.setViewportSize({ width: 1440, height: 940 });
      await page.evaluate(() => localStorage.clear());
      await page.goto('/login');
      await page.fill('input[name=email]', 'admin@example.com');
      await page.fill('input[name=password]', process.env.SEED_ADMIN_PASSWORD);
      await page.locator('button[type=submit]').click();
      await page.getByText('Admin Dashboard').waitFor();
      await page.getByText('Manicure + Pedicure').first().waitFor();
      await page.goto('/reports');
      await page.getByText('Bookings by Day', { exact: true }).waitFor();
      console.log('Desktop admin and reports passed');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

smoke().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
