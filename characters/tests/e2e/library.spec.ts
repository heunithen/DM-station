import { test, expect } from '@playwright/test';

test('creator opens and the local library survives reload and reopening a character', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/DM-station/characters/');
  await expect(page.getByRole('heading', { name: 'Personajes', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Iniciar creación de personaje/ }).first().click();
  await expect(page.getByRole('heading', { name: /Creación de personaje/ })).toBeVisible();
  await expect(page.getByText('Concepto del personaje')).toBeVisible();

  // Insert a persisted record into the browser's real IndexedDB database.
  // CRUD behavior of CharacterStorage is covered separately by the Node tests.
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('dm-station-characters', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('characters', 'readwrite');
      tx.objectStore('characters').put({
        id: 'e2e-character-persistence',
        name: 'Personaje de prueba',
        sections: [{ name: 'PERSONAJE', stats: [{ name: 'Clase', value: 'Guerrero' }] }],
        portrait: '',
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });

  await page.reload();
  const card = page.locator('.character-library-card').filter({ hasText: 'Personaje de prueba' });
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Abrir ficha' }).click();
  await expect(page.getByText('Personaje de prueba', { exact: true }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Volver a la biblioteca', exact: true }).click();
  await expect(page.locator('.character-library-card').filter({ hasText: 'Personaje de prueba' })).toBeVisible();

  expect(pageErrors).toEqual([]);
});
