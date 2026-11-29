import { test, expect } from '@playwright/test';

test('creator opens and the local library survives reload and reopening a character', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/DM-station/characters/');
  await expect(page.getByRole('heading', { name: 'Personajes' })).toBeVisible();
  await page.getByRole('button', { name: /Iniciar creación de personaje/ }).first().click();
  await expect(page.getByRole('heading', { name: /Creación de personaje/ })).toBeVisible();
  await expect(page.getByText('Concepto del personaje')).toBeVisible();

  // Exercise the same IndexedDB storage module used by the UI, in a real browser.
  await page.evaluate(async () => {
    const { CharacterStorage } = await import('/DM-station/characters/src/character-storage.js');
    await CharacterStorage.save({
      id: 'e2e-character-persistence',
      name: 'Personaje de prueba',
      sections: [{ name: 'PERSONAJE', stats: [{ name: 'Clase', value: 'Guerrero' }] }],
      portrait: ''
    });
  });

  await page.reload();
  const card = page.locator('.character-library-card').filter({ hasText: 'Personaje de prueba' });
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Abrir ficha' }).click();
  await expect(page.getByText('Personaje de prueba', { exact: true }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Biblioteca' }).click();
  await expect(page.locator('.character-library-card').filter({ hasText: 'Personaje de prueba' })).toBeVisible();

  expect(pageErrors).toEqual([]);
});
