import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisements.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Публикация объявления через форму', async ({ authedPage, advertisementCreation: _cleanup }) => {
  // Arrange
  const createPage = new CreateAdvertisementPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const myAdvertisements = new MyAdvertisementsPage(authedPage);
  const advertisementPage = new AdvertisementPage(authedPage);
  const advertisement = advertisementData();
  await mainPage.openCreateAdvertisement();
  await createPage.fill(advertisement);

  // Act
  await createPage.publish();

  // Assert
  await mainPage.openProfile();
  await profilePage.openMyAdvertisements();
  await expect(myAdvertisements.advertisementTitle(advertisement.title)).toBeVisible();

  await mainPage.openCatalog();
  await mainPage.search(advertisement.title);
  await expect(mainPage.advertisementTitle(advertisement.title)).toBeVisible();

  await mainPage.openAdvertisement(advertisement.title);
  await expect(advertisementPage.title).toHaveText(advertisement.title);
  await expect(advertisementPage.description).toHaveText(advertisement.description);
  await expect(advertisementPage.price).toHaveText(`${advertisement.price.toLocaleString('ru-RU')} ₽`);
  await expect(advertisementPage.quantity).toHaveText(`В наличии ${advertisement.quantity} шт.`);
  await expect(advertisementPage.photo).toBeVisible();
});

test('Пустая форма показывает три ошибки', async ({ authedPage, advertisementCreation: _cleanup }) => {
  // Arrange
  const mainPage = new MainPage(authedPage);
  const createPage = new CreateAdvertisementPage(authedPage);
  await mainPage.openCreateAdvertisement();

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.form).toBeVisible();
  await expect(createPage.titleError.filter({ visible: true })).toHaveText('Введите название объявления');
  await expect(createPage.descriptionError.filter({ visible: true })).toHaveText('Добавьте описание');
  await expect(createPage.photoError.filter({ visible: true })).toHaveText('Загрузите хотя бы одну фотографию');
});

const limitCases = [
  {
    name: 'Цена выше 1 000 000 ₽',
    values: { price: 1_000_001 },
    error: 'priceError',
    message: 'Цена не должна превышать 1 000 000 ₽',
  },
  {
    name: 'Количество выше 100',
    values: { quantity: 101 },
    error: 'quantityError',
    message: 'Количество не должно превышать 100',
  },
];

for (const { name, values, error, message } of limitCases) {
  test(name, async ({ authedPage, advertisementCreation }) => {
    // Arrange
    const mainPage = new MainPage(authedPage);
    const createPage = new CreateAdvertisementPage(authedPage);
    const advertisement = advertisementData(values);
    await mainPage.openCreateAdvertisement();
    await createPage.fill(advertisement);

    // Act
    await createPage.submit();

    // Assert
    await expect(createPage[error].filter({ visible: true })).toHaveText(message);
    await expect(createPage.title).toHaveValue(advertisement.title);
    await expect(createPage.description).toHaveValue(advertisement.description);
    await expect(createPage.price).toHaveValue(String(advertisement.price));
    await expect(createPage.quantity).toHaveValue(String(advertisement.quantity));
    await expect(createPage.photoPreview).toBeVisible();
    expect(advertisementCreation.requestCount, 'Число запросов на создание объявления').toBe(0);
  });
}

test('Гость перенаправляется на страницу входа', async ({ page }) => {
  // Arrange
  const createPage = new CreateAdvertisementPage(page);
  const loginPage = new LoginPage(page);

  // Act
  await createPage.open();

  // Assert
  await expect(page).toHaveURL('/auth/login');
  await expect(loginPage.heading.filter({ visible: true })).toHaveText('Вход в аккаунт');
});
