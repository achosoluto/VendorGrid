import { test, expect } from '@playwright/test';

// Mock the LM Studio API response
test.beforeEach(async ({ page }) => {
  // Mock the /power API
  await page.route('/power-api/power', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        power: 100
      })
    });
  });

  // Mock the /models API
  await page.route('/lmstudio-api/models', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: [
          { id: 'gpt-oss-20b', name: 'gpt-oss-20b' },
          { id: 'llama3.3:70b-instruct-q2_k', name: 'llama3.3:70b-instruct-q2_k' }
        ]
      })
    });
  });

  // Mock the /embeddings API
  await page.route('/lmstudio-api/embeddings', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        embeddings: []
      })
    });
  });
});

test('should display the active model fetched from LM Studio API', async ({ page }) => {
  // Navigate to the app
  await page.goto('http://localhost:3001');

  // Wait for the TelemetryBar to load
  await page.waitForSelector('.h-16.border-b.border-cerebro-border');

  // Check if the active model is displayed
  const activeModelElement = page.locator('text=Active Model');
  await expect(activeModelElement).toBeVisible();

  // Wait for the active model to be fetched and updated
  await page.waitForTimeout(5000);

  // Verify that the active model is "gpt-oss-20b" (the first model in the mock response)
  const activeModelText = await page.locator('span.font-bold.text-blue-400').textContent();
  expect(activeModelText).toBe('gpt-oss-20b');
});

test('should update the active model when the LM Studio API response changes', async ({ page }) => {
  // Navigate to the app
  await page.goto('http://localhost:3001');

  // Wait for the TelemetryBar to load
  await page.waitForSelector('.h-16.border-b.border-cerebro-border');

  // Initially, the active model should be "gpt-oss-20b"
  let activeModelText = await page.locator('span.font-bold.text-blue-400').textContent();
  expect(activeModelText).toBe('gpt-oss-20b');

  // Update the mock response to return a different active model
  await page.route('/lmstudio-api/models', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: [
          { id: 'llama3.3:70b-instruct-q2_k', name: 'llama3.3:70b-instruct-q2_k' },
          { id: 'gpt-oss-20b', name: 'gpt-oss-20b' }
        ]
      })
    });
  });

  // Wait for the active model to update (every 10 seconds)
  await page.waitForTimeout(10000);

  // Verify that the active model is now "llama3.3:70b-instruct-q2_k"
  activeModelText = await page.locator('span.font-bold.text-blue-400').textContent();
  expect(activeModelText).toBe('llama3.3:70b-instruct-q2_k');
});