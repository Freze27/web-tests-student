import { loadCredentials } from '../configs/environment.js';
import {
  advertisementData,
  createAdvertisement,
  deleteOwnedAdvertisement,
  isCreateAdvertisementRequest,
} from '../helpers/advertisements.js';
import { login } from '../helpers/auth.js';
import { test as base, expect } from './auth.fixture.js';

async function cleanupAdvertisements(request, createdIds, auth, trackingErrors = []) {
  const deletions = await Promise.allSettled(
    [...createdIds].map((id) => deleteOwnedAdvertisement(request, id, auth)),
  );
  const errors = [...trackingErrors];
  for (const deletion of deletions) {
    if (deletion.status === 'rejected') errors.push(deletion.reason);
  }
  if (errors.length > 0) {
    throw new AggregateError(errors, 'Не удалось очистить объявления теста');
  }
}

export const test = base.extend({
  advertisementCreation: async ({ authedPage, request }, use) => {
    const auth = await authedPage.evaluate(() => {
      const { user, token } = JSON.parse(localStorage.getItem('auth-storage'))?.state ?? {};
      return { user: { id: user?.id }, token };
    });
    if (!auth.user.id || !auth.token) {
      throw new Error('На авторизованной странице отсутствуют данные для очистки объявлений');
    }

    const creationRequests = [];
    const createdIds = new Set();
    const errors = [];

    const trackCreation = (browserRequest) => {
      if (!isCreateAdvertisementRequest(browserRequest)) return;

      const creation = browserRequest.response().then(async (response) => {
        if (!response?.ok()) return;

        const { id } = await response.json();
        if (!id) throw new Error('API не вернул ID созданного объявления');
        createdIds.add(id);
      }).catch((error) => errors.push(error));

      creationRequests.push(creation);
    };

    authedPage.on('request', trackCreation);
    try {
      await use({
        get requestCount() {
          return creationRequests.length;
        },
      });
    } finally {
      authedPage.off('request', trackCreation);
      await Promise.all(creationRequests);
      await cleanupAdvertisements(request, createdIds, auth, errors);
    }
  },

  createTestAdvertisement: async ({ request }, use) => {
    const auth = await login(request, loadCredentials());
    if (!auth.user?.id || !auth.token) {
      throw new Error('API входа не вернул данные учебного аккаунта');
    }

    const createdIds = new Set();
    try {
      await use(async () => {
        const advertisement = await createAdvertisement(request, advertisementData(), auth.token);
        createdIds.add(advertisement.id);
        return advertisement;
      });
    } finally {
      await cleanupAdvertisements(request, createdIds, auth);
    }
  },
});

export { expect };
