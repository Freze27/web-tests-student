import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { MainPage } from '../../pages/mainPage.js';

test('При первом открытии избранного список пуст', async ({ page }) => {
  // Arrange
  const favoritesPage = new FavoritesPage(page);

  // Act
  await favoritesPage.open();

  // Assert
  await expect(favoritesPage.heading.filter({ visible: true })).toHaveText('Избранное');
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.advertisementCards).toHaveCount(0);
});

test('При добавлении карточки в избранное в избранном появляется карточка с тем же ID и названием', async ({ page, createTestAdvertisement }) => {
  // Arrange
  const advertisement = await createTestAdvertisement();
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  await mainPage.open();
  await mainPage.search(advertisement.title);
  const catalogCard = mainPage.advertisementCard(advertisement.title);

  // Act
  await catalogCard.toggleFavorite();

  // Assert
  await expect(catalogCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await mainPage.openFavorites();
  const favoriteCard = favoritesPage.advertisementCard(advertisement.title);
  await expect(favoriteCard.title).toBeVisible();
  await expect(favoriteCard.link).toHaveAttribute('href', `/advertisements/${advertisement.id}`);
});

test('После обновления страницы избранного объявление не пропадает из избранного', async ({ page, createTestAdvertisement }) => {
  // Arrange
  const advertisement = await createTestAdvertisement();
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  await mainPage.open();
  await mainPage.search(advertisement.title);
  await mainPage.advertisementCard(advertisement.title).toggleFavorite();
  await mainPage.openFavorites();
  const favoriteCard = favoritesPage.advertisementCard(advertisement.title);
  await favoriteCard.title.waitFor();

  // Act
  await favoritesPage.reload();

  // Assert
  await expect(favoriteCard.title).toBeVisible();
  await expect(favoriteCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('Карточка исчезает из избранного при повторном нажатии сердечка в избранном', async ({ page, createTestAdvertisement }) => {
  // Arrange
  const advertisement = await createTestAdvertisement();
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  await mainPage.open();
  await mainPage.search(advertisement.title);
  const catalogCard = mainPage.advertisementCard(advertisement.title);
  await catalogCard.toggleFavorite();
  await mainPage.openFavorites();

  // Act
  await favoritesPage.advertisementCard(advertisement.title).toggleFavorite();

  // Assert
  await expect(favoritesPage.advertisementCards).toHaveCount(0);
  await mainPage.openCatalog();
  await mainPage.search(advertisement.title);
  await expect(catalogCard.favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('При поиске без совпадений обе карточки скрыты до очистки запроса', async ({ page, createTestAdvertisement }) => {
  // Arrange
  const advertisements = [await createTestAdvertisement(), await createTestAdvertisement()];
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  await mainPage.open();
  for (const advertisement of advertisements) {
    await mainPage.search(advertisement.title);
    await mainPage.advertisementCard(advertisement.title).toggleFavorite();
  }
  await mainPage.openFavorites();
  await expect(favoritesPage.advertisementCards).toHaveCount(advertisements.length);

  // Act
  await favoritesPage.search('nnn-ttt');

  // Assert
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.advertisementCards).toHaveCount(0);

  await favoritesPage.search('');
  for (const advertisement of advertisements) {
    const favoriteCard = favoritesPage.advertisementCard(advertisement.title);
    await expect(favoriteCard.title).toBeVisible();
    await expect(favoriteCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  }
});
