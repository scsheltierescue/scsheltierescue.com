import { expect, test } from '@playwright/test';

test.use({ timezoneId: 'UTC' });

test('footer follows the Eastern year on page load and client navigation', async ({ page }) => {
  // Use the same static build on both sides of midnight in South Carolina.
  await page.clock.setFixedTime(new Date('2036-01-01T04:59:59Z'));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const year = page.locator('#currentYear');

  await expect(year).toHaveText('2035');

  await page.clock.setFixedTime(new Date('2036-01-01T05:00:01Z'));
  await page.evaluate(() => {
    document.addEventListener('astro:after-swap', () => {
      document.documentElement.dataset.footerTestSwapped = 'true';
    }, { once: true });
  });
  await page.getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'Help', exact: true }).click();

  await expect(page).toHaveURL(/\/help\/?$/);
  await expect(page.locator('html')).toHaveAttribute('data-footer-test-swapped', 'true');
  await expect(year).toHaveText('2036');
});
