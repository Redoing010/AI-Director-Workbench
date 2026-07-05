import { expect, test } from '@playwright/test';

test('shows the P0 director workspace', async ({ page }) => {
  await page.goto('/projects/demo');

  await expect(page.getByText('AI Director OS')).toBeVisible();
  await expect(page.getByText('Shot Lab')).toBeVisible();
  await expect(page.getByText('QA')).toBeVisible();
  await expect(page.getByText('cameraPlan')).toBeVisible();
});
