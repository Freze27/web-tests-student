import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { baseURL } from '../configs/environment.js';

const advertisementPath = '/api/v1/advertisement';
const advertisementsPath = '/api/v1/advertisements';
const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  return {
    title: `E2E-Test ${randomUUID()}`,
    description: 'Описание тестового объявления',
    price: 1000,
    quantity: 3,
    photoPath,
    ...overrides,
  };
}

export async function waitForAdvertisementSearch(page, title) {
  const response = await page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.origin === new URL(baseURL).origin
      && url.pathname === advertisementsPath
      && url.searchParams.get('search') === title
      && response.ok();
  });
  await response.finished();
}

export function isCreateAdvertisementRequest(request) {
  const url = new URL(request.url());
  return request.method() === 'POST'
    && url.origin === new URL(baseURL).origin
    && url.pathname === advertisementPath;
}

export async function createAdvertisement(request, { title, description, price, quantity, photoPath }, token) {
  const response = await request.post(advertisementPath, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title,
      description,
      price,
      quantity,
      photos: createReadStream(photoPath),
    },
  });
  if (!response.ok()) {
    throw new Error(`Не удалось создать объявление: HTTP ${response.status()}`);
  }

  const advertisement = await response.json();
  if (!advertisement.id) throw new Error('API не вернул ID созданного объявления');
  return advertisement;
}

export async function deleteOwnedAdvertisement(request, id, { user, token }) {
  const params = { id };
  const response = await request.get(advertisementPath, { params });
  if (response.status() === 404) return;
  if (!response.ok()) {
    throw new Error(`Не удалось проверить владельца объявления ${id}: HTTP ${response.status()}`);
  }

  const advertisement = await response.json();
  if (advertisement.id !== id || !user.id || advertisement.user_id !== user.id) {
    throw new Error(`Не удалось подтвердить, что объявление ${id} принадлежит учебному аккаунту`);
  }

  const deletion = await request.delete(advertisementPath, {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!deletion.ok() && deletion.status() !== 404) {
    throw new Error(`Не удалось удалить объявление ${id}: HTTP ${deletion.status()}`);
  }
}
